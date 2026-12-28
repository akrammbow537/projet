-- Comptes membres : prénom, nom, e-mail et mot de passe propre à l'application. À exécuter après welcome.sql.
-- L'identifiant (M001 DCCR) et un code de confirmation partent par e-mail.
alter table public.members
  add column email text unique,
  add column verified boolean not null default false,
  add column pending_hash text,
  add column otp_hash text,
  add column otp_expires timestamptz,
  add column otp_failed int not null default 0,
  add column otp_sent_at timestamptz,
  add column otp_count int not null default 0;
grant select (email, verified) on public.members to authenticated;

drop function public.member_login(text, text, text, text);
drop function public.create_member(text, text);
drop function public.reset_member_pin(uuid);
alter sequence public.member_number restart with 1;

-- Clé connue du seul serveur du site : sans elle, personne ne peut obtenir un code de confirmation.
create table public.server_keys (hash text primary key);
alter table public.server_keys enable row level security;
revoke all on public.server_keys from anon, authenticated;

create or replace function public.check_server(p_key text) returns void
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from server_keys where hash = encode(digest(coalesce(p_key, ''), 'sha256'), 'hex')) then raise exception 'forbidden'; end if;
end $$;

create or replace function public.open_session(p_id uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare token text := encode(gen_random_bytes(32), 'hex');
begin
  delete from member_sessions where member_id = p_id and expires_at < now();
  insert into member_sessions values (encode(digest(token, 'sha256'), 'hex'), p_id, now() + interval '90 days');
  update members set failed = 0, locked_until = null, last_login = now() where id = p_id; -- arme le message de bienvenue
  return token;
end $$;

-- p_verify : true quand l'envoi d'e-mails est branché ; sinon le compte est activé tout de suite.
create or replace function public.member_register(p_key text, p_first text, p_last text, p_email text, p_password text, p_verify boolean) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare m members; v_email text := lower(trim(p_email)); v_first text := trim(p_first); v_last text := trim(p_last);
  v_otp text; v_hash text; n bigint;
begin
  perform check_server(p_key);
  if char_length(coalesce(v_first, '')) not between 1 and 60 or char_length(coalesce(v_last, '')) not between 1 and 60
     or coalesce(v_email, '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 120
     or char_length(coalesce(p_password, '')) not between 8 and 72 then
    return jsonb_build_object('error', 'invalid');
  end if;
  perform pg_advisory_xact_lock(hashtext(v_email));
  select * into m from members where email = v_email for update;
  if m.verified and (not p_verify or not m.active) then return jsonb_build_object('error', 'exists'); end if;
  -- limites d'envoi : 1 par minute et 5 par jour et par adresse, 80 par jour au total
  if p_verify and (m.otp_sent_at > now() - interval '1 minute' or (m.otp_count >= 5 and m.otp_sent_at > now() - interval '1 day')) then
    return jsonb_build_object('error', 'wait');
  end if;
  if (p_verify and (select count(*) from members where otp_sent_at > now() - interval '1 day') >= 80)
     or (m.id is null and (select count(*) from members where created_at > now() - interval '1 hour') >= 40) then
    return jsonb_build_object('error', 'busy');
  end if;
  v_hash := crypt(p_password, gen_salt('bf', 8));
  if m.id is null then
    n := nextval('member_number');
    insert into members(code, first_name, last_name, email, pin_hash)
    values ('M' || case when n < 1000 then lpad(n::text, 3, '0') else n::text end || ' DCCR', v_first, v_last, v_email, v_hash)
    returning * into m;
  elsif not m.verified then
    update members set first_name = v_first, last_name = v_last, pin_hash = v_hash where id = m.id returning * into m;
  end if;
  if not p_verify then
    update members set verified = true where id = m.id;
    return jsonb_build_object('code', m.code, 'token', open_session(m.id));
  end if;
  v_otp := new_pin();
  -- pour un compte existant (mot de passe oublié), le nouveau mot de passe attend la confirmation
  update members set pending_hash = v_hash, otp_hash = crypt(v_otp, gen_salt('bf', 6)), otp_expires = now() + interval '30 minutes',
    otp_failed = 0, otp_count = case when otp_sent_at > now() - interval '1 day' then otp_count + 1 else 1 end, otp_sent_at = now()
  where id = m.id;
  return jsonb_build_object('code', m.code, 'otp', v_otp, 'first_name', m.first_name);
end $$;

create or replace function public.member_verify(p_key text, p_email text, p_code text, p_otp text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare m members;
begin
  perform check_server(p_key);
  select * into m from members where email = lower(trim(p_email)) for update;
  if m.id is null or not m.active or m.otp_hash is null or m.otp_expires < now() or m.otp_failed >= 5 then return null; end if;
  if upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g')) <> replace(m.code, ' ', '')
     or m.otp_hash <> crypt(coalesce(p_otp, ''), m.otp_hash) then
    update members set otp_failed = otp_failed + 1 where id = m.id;
    return null;
  end if;
  delete from member_sessions where member_id = m.id;
  update members set pin_hash = coalesce(pending_hash, pin_hash), verified = true, pending_hash = null, otp_hash = null where id = m.id;
  return open_session(m.id);
end $$;

-- Connexion : 5 essais ratés bloquent 15 minutes.
create or replace function public.member_login(p_email text, p_password text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare m members;
begin
  select * into m from members where email = lower(trim(p_email)) for update;
  if m.id is null or not m.verified or not m.active or m.locked_until > now() then return null; end if;
  if m.pin_hash <> crypt(coalesce(p_password, ''), m.pin_hash) then
    update members set failed = failed + 1,
      locked_until = case when (failed + 1) % 5 = 0 then now() + interval '15 minutes' else locked_until end where id = m.id;
    return null;
  end if;
  return open_session(m.id);
end $$;

revoke execute on function public.check_server(text), public.open_session(uuid) from public, anon, authenticated;
grant execute on function public.member_register(text, text, text, text, text, boolean),
  public.member_verify(text, text, text, text), public.member_login(text, text) to anon, authenticated;
