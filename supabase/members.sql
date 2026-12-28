-- Membres (identifiant M0001 + code secret) et notifications. À exécuter après schema.sql.
create sequence public.member_number;

create table public.members (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  first_name text not null check (char_length(first_name) between 1 and 60),
  last_name text not null check (char_length(last_name) between 1 and 60),
  pin_hash text not null,
  active boolean not null default true,
  failed int not null default 0,
  locked_until timestamptz,
  last_login timestamptz,
  created_at timestamptz not null default now()
);
create table public.member_sessions (
  token_hash text primary key,
  member_id uuid not null references public.members(id) on delete cascade,
  expires_at timestamptz not null
);
create table public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 600 and endpoint ~
    '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'),
  member_id uuid not null references public.members(id) on delete cascade,
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 80),
  body text not null check (char_length(body) between 2 and 500),
  created_at timestamptz not null default now()
);

-- Aucune table n'est lisible par le public : tout passe par les fonctions ci-dessous.
alter table public.members enable row level security;
alter table public.member_sessions enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.notifications enable row level security;
revoke all on public.members, public.member_sessions, public.push_subscriptions, public.notifications from anon, authenticated;
grant select (id, code, first_name, last_name, active, failed, locked_until, last_login, created_at), update (active), delete on public.members to authenticated;
grant select, insert, delete on public.notifications to authenticated;
grant select, delete on public.push_subscriptions to authenticated;

create policy admin_all on public.members for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy staff_all on public.notifications for all to authenticated using (public.has_role('admin','editor')) with check (public.has_role('admin','editor'));
create policy staff_read on public.push_subscriptions for select to authenticated using (public.has_role('admin','editor'));
create policy staff_delete on public.push_subscriptions for delete to authenticated using (public.has_role('admin','editor'));
create trigger audit after insert or update or delete on public.notifications for each row execute function public.log_action();

create or replace function public.clean_name(s text) returns text language sql immutable set search_path = public as
$$ select regexp_replace(translate(lower(coalesce(s, '')), 'àâäáãéèêëíìîïóòôöõúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'), '[^a-z0-9]', '', 'g') $$;

create or replace function public.new_pin() returns text language sql volatile set search_path = public, extensions as
$$ select lpad((('x' || encode(gen_random_bytes(4), 'hex'))::bit(32)::bigint % 1000000)::text, 6, '0') $$;

-- Administration : le code secret n'est affiché qu'une fois, seule son empreinte est gardée.
create or replace function public.create_member(p_first text, p_last text) returns table(code text, pin text)
language plpgsql security definer set search_path = public, extensions as $$
declare v_code text; v_pin text := new_pin();
begin
  if not has_role('admin') then raise exception 'forbidden'; end if;
  v_code := 'M' || lpad(nextval('member_number')::text, 4, '0');
  insert into members(code, first_name, last_name, pin_hash) values (v_code, trim(p_first), trim(p_last), crypt(v_pin, gen_salt('bf', 8)));
  return query select v_code, v_pin;
end $$;

create or replace function public.reset_member_pin(p_id uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_pin text := new_pin();
begin
  if not has_role('admin') then raise exception 'forbidden'; end if;
  update members set pin_hash = crypt(v_pin, gen_salt('bf', 8)), failed = 0, locked_until = null where id = p_id;
  if not found then raise exception 'not_found'; end if;
  delete from member_sessions where member_id = p_id;
  return v_pin;
end $$;

-- Connexion : 5 essais ratés bloquent 15 minutes ; au 15e, il faut un nouveau code.
create or replace function public.member_login(p_first text, p_last text, p_code text, p_pin text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare m members; token text;
begin
  select * into m from members where code = upper(trim(p_code)) for update;
  if m.id is null or not m.active or m.failed >= 15 or m.locked_until > now() then return null; end if;
  if m.pin_hash <> crypt(coalesce(p_pin, ''), m.pin_hash)
     or clean_name(p_first) <> clean_name(m.first_name) or clean_name(p_last) <> clean_name(m.last_name) then
    update members set failed = failed + 1,
      locked_until = case when (failed + 1) % 5 = 0 then now() + interval '15 minutes' else locked_until end where id = m.id;
    return null; -- pas d'exception : le compteur doit être enregistré
  end if;
  token := encode(gen_random_bytes(32), 'hex');
  delete from member_sessions where member_id = m.id and expires_at < now();
  insert into member_sessions values (encode(digest(token, 'sha256'), 'hex'), m.id, now() + interval '90 days');
  update members set failed = 0, locked_until = null, last_login = now() where id = m.id;
  return token;
end $$;

create or replace function public.session_member(p_token text) returns uuid
language sql stable security definer set search_path = public, extensions as
$$ select m.id from member_sessions s join members m on m.id = s.member_id
   where s.token_hash = encode(digest(p_token, 'sha256'), 'hex') and s.expires_at > now() and m.active $$;

create or replace function public.member_home(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare uid uuid := session_member(p_token);
begin
  if uid is null then return null; end if;
  return (select jsonb_build_object('code', code, 'first_name', first_name, 'last_name', last_name,
    'notifications', (select coalesce(jsonb_agg(n order by n.created_at desc), '[]') from
      (select id, title, body, created_at from notifications order by created_at desc limit 30) n))
    from members where id = uid);
end $$;

create or replace function public.member_subscribe(p_token text, p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid := session_member(p_token);
begin
  if uid is null then return false; end if;
  insert into push_subscriptions(endpoint, member_id, p256dh, auth) values (p_endpoint, uid, p_p256dh, p_auth)
  on conflict (endpoint) do update set member_id = excluded.member_id, p256dh = excluded.p256dh, auth = excluded.auth;
  -- au plus 5 appareils par membre
  delete from push_subscriptions where member_id = uid and endpoint not in
    (select endpoint from push_subscriptions where member_id = uid order by created_at desc limit 5);
  return true;
end $$;

create or replace function public.member_logout(p_token text, p_endpoint text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from push_subscriptions where endpoint = p_endpoint and member_id = session_member(p_token);
  delete from member_sessions where token_hash = encode(digest(p_token, 'sha256'), 'hex');
end $$;

revoke execute on function public.clean_name(text), public.new_pin(), public.session_member(text) from public, anon, authenticated;
revoke execute on function public.create_member(text, text), public.reset_member_pin(uuid) from public, anon;
grant execute on function public.create_member(text, text), public.reset_member_pin(uuid) to authenticated;
grant execute on function public.member_login(text, text, text, text), public.member_home(text),
  public.member_subscribe(text, text, text, text), public.member_logout(text, text) to anon, authenticated;
