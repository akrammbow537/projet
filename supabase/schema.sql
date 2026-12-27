-- DAARA KHITMATOUL KHADIM : schéma complet (à exécuter une fois dans Supabase > SQL Editor)

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);

create table public.administrators (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null check (role in ('admin','editor','events')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  position int not null default 0
);

create table public.galleries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  path text,
  caption text,
  category text not null default 'activites',
  year int,
  gallery_id uuid references public.galleries(id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  cover_url text,
  category_id uuid references public.categories(id) on delete set null,
  author text,
  gallery_id uuid references public.galleries(id) on delete set null,
  video_urls text,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  kind text not null default 'autre' check (kind in ('thiant','gamou','magal','laylatoul-qadr','ramadan','autre')),
  event_date date,
  start_time time,
  location text,
  description text,
  program text,
  poster_url text,
  gallery_id uuid references public.galleries(id) on delete set null,
  video_urls text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  image_url text,
  gallery_id uuid references public.galleries(id) on delete set null,
  video_urls text,
  position int not null default 0,
  is_published boolean not null default true
);

create table public.historical_milestones (
  id uuid primary key default gen_random_uuid(),
  period text not null,
  title text not null,
  description text,
  position int not null default 0,
  is_published boolean not null default true
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  content text not null,
  is_published boolean not null default false
);

create table public.video_contents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  youtube_url text not null check (youtube_url ~ '^https://((www|m)\.)?(youtube\.com|youtu\.be)/'),
  category text not null default 'emissions',
  description text,
  thumbnail_url text,
  featured boolean not null default false,
  is_published boolean not null default true,
  published_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value text not null default ''
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (char_length(phone) <= 40),
  subject text not null check (char_length(subject) between 2 and 150),
  message text not null check (char_length(message) between 10 and 4000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  user_email text,
  action text not null,
  table_name text not null,
  record_id text,
  created_at timestamptz not null default now()
);

-- Bannières et publicités
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  image_url text,
  link_url text check (link_url is null or link_url = '' or link_url ~ '^(https://|/($|[^/]))'),
  placement text not null default 'accueil' check (placement in ('haut','accueil','bas')),
  starts_on date,
  ends_on date,
  position int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Visites : des compteurs par jour et par page, aucune donnée personnelle
create table public.page_views (
  day date not null,
  path text not null,
  views int not null default 0,
  visitors int not null default 0,
  primary key (day, path)
);

-- ---------- Fonctions ----------
create or replace function public.has_role(variadic roles text[]) returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce(auth.jwt()->>'aal', '') = 'aal2' -- double authentification obligatoire
  and exists(select 1 from administrators where user_id = auth.uid() and role = any(roles)) $$;

create or replace function public.track_view(p_path text, p_new boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_path is null or p_path !~ '^/[a-z0-9/_-]{0,120}$' or p_path like '/admin%' or p_path like '/acces%' then return; end if;
  -- plafond : empêche de remplir la base avec des adresses inventées
  if (select count(*) from page_views where day = current_date) >= 300
     and not exists(select 1 from page_views where day = current_date and path = p_path) then return; end if;
  insert into page_views(day, path, views, visitors) values (current_date, p_path, 1, case when p_new then 1 else 0 end)
  on conflict (day, path) do update set views = page_views.views + 1, visitors = page_views.visitors + excluded.visitors;
end $$;

create or replace function public.visit_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not has_role('admin') then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'days', (select coalesce(jsonb_agg(d order by d.day desc), '[]') from
      (select day, sum(views) views, sum(visitors) visitors from page_views where day > current_date - 30 group by day) d),
    'pages', (select coalesce(jsonb_agg(p order by p.views desc), '[]') from
      (select path, sum(views) views from page_views where day > current_date - 30 group by path order by sum(views) desc limit 10) p));
end $$;
revoke execute on function public.visit_stats() from public, anon;
grant execute on function public.visit_stats() to authenticated;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles(id, email) select id, email from auth.users on conflict (id) do nothing;

create or replace function public.log_action() returns trigger
language plpgsql security definer set search_path = public as $$
declare r jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
begin
  if auth.uid() is not null then
    insert into audit_log(user_email, action, table_name, record_id)
    values ((select email from profiles where id = auth.uid()), tg_op, tg_table_name,
            coalesce(r->>'title', r->>'name', r->>'key', r->>'caption', r->>'id', r->>'user_id'));
  end if;
  return null;
end $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as
$$ begin new.updated_at := now(); return new; end $$;
create trigger articles_touch before update on public.articles for each row execute function public.touch_updated_at();

-- Anti-spam : 3 messages par e-mail et 30 au total par heure
create or replace function public.limit_contact() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from contact_messages where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from contact_messages where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'rate_limit';
  end if;
  new.is_read := false;
  new.created_at := now();
  return new;
end $$;
create trigger contact_limit before insert on public.contact_messages for each row execute function public.limit_contact();

-- Gestion des membres (administrateur principal uniquement)
create or replace function public.set_member_role(member_email text, new_role text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not has_role('admin') then raise exception 'forbidden'; end if;
  select id into uid from profiles where lower(email) = lower(member_email);
  if uid is null then raise exception 'user_not_found'; end if;
  if uid = auth.uid() then raise exception 'cannot_change_self'; end if;
  if new_role = 'none' then
    delete from administrators where user_id = uid;
  else
    insert into administrators(user_id, role) values (uid, new_role)
    on conflict (user_id) do update set role = excluded.role;
  end if;
end $$;
revoke execute on function public.set_member_role(text, text) from public, anon;
grant execute on function public.set_member_role(text, text) to authenticated;

-- Fonctions internes : non appelables depuis l'API
revoke execute on function public.handle_new_user(), public.log_action(), public.limit_contact(), public.touch_updated_at() from public, anon, authenticated;
revoke execute on function public.has_role(text[]) from public, anon;
grant execute on function public.has_role(text[]) to authenticated;

-- ---------- Sécurité : RLS ----------
do $$
declare t text;
begin
  foreach t in array array['profiles','administrators','categories','galleries','media','articles','events','activities',
    'historical_milestones','testimonials','video_contents','site_settings','contact_messages','audit_log','banners','page_views'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
  foreach t in array array['administrators','categories','galleries','media','articles','events','activities',
    'historical_milestones','testimonials','video_contents','site_settings','banners'] loop
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function public.log_action()', t);
  end loop;
  -- contenus gérés par administrateur et éditeur
  foreach t in array array['categories','articles','activities','historical_milestones','testimonials','video_contents','banners'] loop
    execute format('create policy staff_all on public.%I for all to authenticated using (public.has_role(''admin'',''editor'')) with check (public.has_role(''admin'',''editor''))', t);
  end loop;
  -- contenus aussi gérés par le gestionnaire des événements
  foreach t in array array['events','galleries','media'] loop
    execute format('create policy staff_all on public.%I for all to authenticated using (public.has_role(''admin'',''editor'',''events'')) with check (public.has_role(''admin'',''editor'',''events''))', t);
  end loop;
end $$;

create policy public_read on public.categories for select using (true);
create policy public_read on public.galleries for select using (is_published);
create policy public_read on public.media for select using (is_published);
create policy public_read on public.articles for select using (status = 'published' and published_at <= now());
create policy public_read on public.events for select using (is_published);
create policy public_read on public.activities for select using (is_published);
create policy public_read on public.historical_milestones for select using (is_published);
create policy public_read on public.testimonials for select using (is_published);
create policy public_read on public.video_contents for select using (is_published);
create policy public_read on public.site_settings for select using (true);
create policy public_read on public.banners for select using (is_published
  and (starts_on is null or starts_on <= current_date) and (ends_on is null or ends_on >= current_date));

-- Les clés « site.* » (logo, couleurs, liens, Wave, coordonnées) sont réservées à l'administrateur principal
create policy settings_admin on public.site_settings for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));
create policy settings_editor on public.site_settings for all to authenticated
  using (public.has_role('editor') and key not like 'site.%') with check (public.has_role('editor') and key not like 'site.%');

create policy send on public.contact_messages for insert to anon, authenticated with check (true);
create policy admin_read on public.contact_messages for select to authenticated using (public.has_role('admin'));
create policy admin_update on public.contact_messages for update to authenticated using (public.has_role('admin'));
create policy admin_delete on public.contact_messages for delete to authenticated using (public.has_role('admin'));

create policy own_or_admin on public.profiles for select to authenticated using (id = auth.uid() or public.has_role('admin'));
create policy own_or_admin on public.administrators for select to authenticated using (user_id = auth.uid() or public.has_role('admin'));
create policy admin_read on public.audit_log for select to authenticated using (public.has_role('admin'));

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant insert on public.contact_messages to anon;

-- ---------- Stockage des images ----------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
    values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp'])
    on conflict (id) do nothing;
    execute $p$ create policy media_staff on storage.objects for all to authenticated
      using (bucket_id = 'media' and public.has_role('admin','editor','events'))
      with check (bucket_id = 'media' and public.has_role('admin','editor','events')) $p$;
  end if;
end $$;
