-- ════════════════════════════════════════════════════════════════
--  PORTFOLIO MOHAMED HARO — Schéma Supabase sécurisé (RLS + Storage)
--  Déjà appliqué sur le projet portfolio-mohamed-haro (eu-west-3).
--  Conservé ici comme référence / sauvegarde.
-- ════════════════════════════════════════════════════════════════

create table if not exists public.portfolio_data (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on public.portfolio_data to anon, authenticated;
grant insert, update, delete on public.portfolio_data to authenticated;

alter table public.portfolio_data enable row level security;

drop policy if exists "portfolio_lecture_publique" on public.portfolio_data;
create policy "portfolio_lecture_publique"
  on public.portfolio_data
  for select
  to anon, authenticated
  using (id = 'main');

drop policy if exists "portfolio_insertion_admin" on public.portfolio_data;
create policy "portfolio_insertion_admin"
  on public.portfolio_data
  for insert
  to authenticated
  with check (
    id = 'main'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  );

drop policy if exists "portfolio_maj_admin" on public.portfolio_data;
create policy "portfolio_maj_admin"
  on public.portfolio_data
  for update
  to authenticated
  using (
    id = 'main'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  )
  with check (
    id = 'main'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  );

drop policy if exists "portfolio_suppression_admin" on public.portfolio_data;
create policy "portfolio_suppression_admin"
  on public.portfolio_data
  for delete
  to authenticated
  using (
    id = 'main'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  15728640,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
    'video/mp4', 'video/webm',
    'application/pdf'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media_lecture_publique" on storage.objects;
create policy "media_lecture_publique"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "media_insertion_admin" on storage.objects;
create policy "media_insertion_admin"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-media'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  );

drop policy if exists "media_maj_admin" on storage.objects;
create policy "media_maj_admin"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  )
  with check (
    bucket_id = 'portfolio-media'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  );

drop policy if exists "media_suppression_admin" on storage.objects;
create policy "media_suppression_admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and lower((select auth.jwt()) ->> 'email') = 'haromohamed727@gmail.com'
  );
