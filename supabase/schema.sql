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

-- ── Vérification stricte admin : 2FA TOTP natif (aal2) + expiration 30 min ─
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_verified_admin_session()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select
    pg_catalog.lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'haromohamed727@gmail.com'
    and coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
    and exists (
      select 1
      from pg_catalog.jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) as elem
      where (elem ->> 'method') = 'totp'
        and pg_catalog.to_timestamp((elem ->> 'timestamp')::bigint) > pg_catalog.now() - interval '30 minutes'
    );
$$;

revoke all on function private.is_verified_admin_session() from public, anon;
grant execute on function private.is_verified_admin_session() to authenticated;

drop policy if exists "portfolio_insertion_admin" on public.portfolio_data;
create policy "portfolio_insertion_admin"
  on public.portfolio_data
  for insert
  to authenticated
  with check (
    id = 'main'
    and (select private.is_verified_admin_session())
  );

drop policy if exists "portfolio_maj_admin" on public.portfolio_data;
create policy "portfolio_maj_admin"
  on public.portfolio_data
  for update
  to authenticated
  using (
    id = 'main'
    and (select private.is_verified_admin_session())
  )
  with check (
    id = 'main'
    and (select private.is_verified_admin_session())
  );

drop policy if exists "portfolio_suppression_admin" on public.portfolio_data;
create policy "portfolio_suppression_admin"
  on public.portfolio_data
  for delete
  to authenticated
  using (
    id = 'main'
    and (select private.is_verified_admin_session())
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
    and (select private.is_verified_admin_session())
  );

drop policy if exists "media_maj_admin" on storage.objects;
create policy "media_maj_admin"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (select private.is_verified_admin_session())
  )
  with check (
    bucket_id = 'portfolio-media'
    and (select private.is_verified_admin_session())
  );

drop policy if exists "media_suppression_admin" on storage.objects;
create policy "media_suppression_admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (select private.is_verified_admin_session())
  );

-- ── Messagerie Contact (public.contact_messages) ──────────────
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(trim(nom)) between 1 and 120),
  email text not null check (char_length(trim(email)) between 3 and 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  sujet text not null default '' check (char_length(sujet) <= 200),
  message text not null check (char_length(trim(message)) between 1 and 5000),
  lu boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at
  on public.contact_messages (created_at desc);

grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

alter table public.contact_messages enable row level security;

drop policy if exists "messages_envoi_public" on public.contact_messages;
create policy "messages_envoi_public"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (lu = false);

drop policy if exists "messages_lecture_admin" on public.contact_messages;
create policy "messages_lecture_admin"
  on public.contact_messages
  for select
  to authenticated
  using ((select private.is_verified_admin_session()));

drop policy if exists "messages_maj_admin" on public.contact_messages;
create policy "messages_maj_admin"
  on public.contact_messages
  for update
  to authenticated
  using ((select private.is_verified_admin_session()))
  with check ((select private.is_verified_admin_session()));

drop policy if exists "messages_suppression_admin" on public.contact_messages;
create policy "messages_suppression_admin"
  on public.contact_messages
  for delete
  to authenticated
  using ((select private.is_verified_admin_session()));
