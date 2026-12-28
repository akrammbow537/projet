-- Message de bienvenue, 2 minutes après la première connexion d'un membre. À exécuter après members.sql.
alter table public.members add column welcome_at timestamptz, add column welcome_sent_at timestamptz;

create or replace function public.welcome_text() returns text language sql immutable set search_path = public as
$$ select 'DALAL AK DIAM MBOKK MII SI KHITMAH APP FI DINAGN FI YATAL LIGUEYOU DAARA DJI SI FANDD YEPP INCHALLAH AK LEPP LOUY XIBARR CI DAARA DJI DIEUREUDIEUF'::text $$;

-- programme le message à la première connexion ; un nouveau code secret le reprogramme
create or replace function public.plan_welcome() returns trigger language plpgsql set search_path = public as $$
begin
  if new.pin_hash is distinct from old.pin_hash then
    new.welcome_at := null; new.welcome_sent_at := null;
  elsif new.last_login is distinct from old.last_login and new.welcome_at is null then
    new.welcome_at := now() + interval '2 minutes';
  end if;
  return new;
end $$;
create trigger members_welcome before update on public.members for each row execute function public.plan_welcome();

create or replace function public.member_home(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare uid uuid := session_member(p_token);
begin
  if uid is null then return null; end if;
  return (select jsonb_build_object('code', m.code, 'first_name', m.first_name, 'last_name', m.last_name,
    'welcome_pending', m.welcome_sent_at is null,
    'welcome_in', greatest(0, ceil(extract(epoch from (m.welcome_at - now()))))::int,
    'notifications', (select coalesce(jsonb_agg(n order by n.created_at desc), '[]') from (
      select id::text, title, body, created_at from notifications
      union all
      select 'bienvenue', 'Bienvenue au Daara', welcome_text(), m.welcome_at where m.welcome_at <= now()
      order by created_at desc limit 30) n))
    from members m where m.id = uid);
end $$;

-- Réserve l'envoi (une seule fois) et donne les appareils du membre connecté.
create or replace function public.member_claim_welcome(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid := session_member(p_token); subs jsonb;
begin
  if uid is null then return null; end if;
  select jsonb_agg(jsonb_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)) into subs
    from push_subscriptions where member_id = uid;
  if subs is null then return null; end if;
  update members set welcome_sent_at = now() where id = uid and welcome_sent_at is null and welcome_at <= now();
  if not found then return null; end if;
  return jsonb_build_object('body', welcome_text(), 'subs', subs);
end $$;
revoke execute on function public.welcome_text(), public.plan_welcome() from public, anon, authenticated;
grant execute on function public.member_claim_welcome(text) to anon, authenticated;
