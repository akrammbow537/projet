-- Dernière visite des membres, pour le tableau de bord. À exécuter après accounts.sql.
alter table public.members add column last_seen timestamptz;
grant select (last_seen) on public.members to authenticated;

create or replace function public.member_seen(p_token text) returns void
language sql security definer set search_path = public, extensions as
$$ update members set last_seen = now() where id = session_member(p_token) and (last_seen is null or last_seen < now() - interval '1 minute') $$;
grant execute on function public.member_seen(text) to anon, authenticated;
