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

-- ── Vérification stricte admin : 2FA Reauthentication (code 6 chiffres) + expiration 30 min ─
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists private.admin_2fa_sessions (
  session_id uuid primary key,
  user_id uuid not null,
  verified_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists idx_admin_2fa_sessions_expires_at
  on private.admin_2fa_sessions (expires_at);

alter table private.admin_2fa_sessions enable row level security;
revoke all on table private.admin_2fa_sessions from public, anon, authenticated;

create table if not exists private.admin_2fa_attempts (
  token_hash text primary key,
  attempts integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table private.admin_2fa_attempts enable row level security;
revoke all on table private.admin_2fa_attempts from public, anon, authenticated;

create or replace function private.is_verified_admin_session()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and pg_catalog.lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'haromohamed727@gmail.com'
    and exists (
      select 1
      from private.admin_2fa_sessions s
      where s.session_id = nullif((select auth.jwt()) ->> 'session_id', '')::uuid
        and s.user_id = (select auth.uid())
        and s.expires_at > pg_catalog.now()
    );
$$;

revoke all on function private.is_verified_admin_session() from public, anon;
grant execute on function private.is_verified_admin_session() to authenticated;

create or replace function public.verify_admin_2fa(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := pg_catalog.lower(coalesce(auth.jwt() ->> 'email', ''));
  v_session_id uuid;
  v_code text := pg_catalog.regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g');
  v_stored_hash text;
  v_relates_to text;
  v_sent_at timestamptz;
  v_cand_rel text;
  v_cand_mail text;
  v_attempts integer;
  v_expires_at timestamptz;
begin
  if v_uid is null or v_email <> 'haromohamed727@gmail.com' then
    raise exception 'Accès refusé.' using errcode = '42501';
  end if;

  begin
    v_session_id := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  exception when others then
    v_session_id := null;
  end;
  if v_session_id is null then
    raise exception 'Session invalide.' using errcode = '42501';
  end if;

  if pg_catalog.char_length(v_code) not between 6 and 10 then
    raise exception 'Le code de vérification doit contenir entre 6 et 10 chiffres.' using errcode = '22023';
  end if;

  select t.token_hash, coalesce(t.relates_to, v_email), t.created_at at time zone 'utc'
    into v_stored_hash, v_relates_to, v_sent_at
  from auth.one_time_tokens t
  where t.user_id = v_uid
    and t.token_type = 'reauthentication_token'
  order by t.created_at desc
  limit 1;

  if v_stored_hash is null or v_stored_hash = '' then
    select nullif(u.reauthentication_token, ''), coalesce(u.email, v_email), u.reauthentication_sent_at
      into v_stored_hash, v_relates_to, v_sent_at
    from auth.users u
    where u.id = v_uid;
  end if;

  if v_stored_hash is null or v_stored_hash = '' then
    raise exception 'Aucun code actif. Demandez un nouveau code.' using errcode = '28000';
  end if;

  if v_sent_at is not null and v_sent_at < pg_catalog.now() - interval '10 minutes' then
    delete from auth.one_time_tokens where user_id = v_uid and token_type = 'reauthentication_token';
    update auth.users set reauthentication_token = '' where id = v_uid;
    delete from private.admin_2fa_attempts where token_hash = v_stored_hash;
    raise exception 'Code expiré. Demandez un nouveau code.' using errcode = '28000';
  end if;

  v_cand_rel := pg_catalog.encode(extensions.digest(v_relates_to || v_code, 'sha224'), 'hex');
  v_cand_mail := pg_catalog.encode(extensions.digest(v_email || v_code, 'sha224'), 'hex');

  if v_stored_hash <> v_cand_rel and v_stored_hash <> v_cand_mail and v_stored_hash <> v_code then
    insert into private.admin_2fa_attempts (token_hash, attempts, updated_at)
    values (v_stored_hash, 1, pg_catalog.now())
    on conflict (token_hash) do update
      set attempts = private.admin_2fa_attempts.attempts + 1,
          updated_at = pg_catalog.now()
    returning attempts into v_attempts;

    if v_attempts >= 5 then
      delete from auth.one_time_tokens where user_id = v_uid and token_type = 'reauthentication_token';
      update auth.users set reauthentication_token = '' where id = v_uid;
      delete from private.admin_2fa_attempts where token_hash = v_stored_hash;
      raise exception 'Trop de tentatives. Demandez un nouveau code.' using errcode = '28000';
    end if;

    raise exception 'Code invalide.' using errcode = '28000';
  end if;

  delete from auth.one_time_tokens where user_id = v_uid and token_type = 'reauthentication_token';
  update auth.users set reauthentication_token = '' where id = v_uid;
  delete from private.admin_2fa_attempts where token_hash = v_stored_hash or updated_at < pg_catalog.now() - interval '1 hour';
  delete from private.admin_2fa_sessions where expires_at <= pg_catalog.now();

  v_expires_at := pg_catalog.now() + interval '30 minutes';

  insert into private.admin_2fa_sessions (session_id, user_id, verified_at, expires_at)
  values (v_session_id, v_uid, pg_catalog.now(), v_expires_at)
  on conflict (session_id) do update
    set verified_at = excluded.verified_at,
        expires_at = excluded.expires_at;

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'expires_at', v_expires_at
  );
end;
$$;

revoke all on function public.verify_admin_2fa(text) from public, anon;
grant execute on function public.verify_admin_2fa(text) to authenticated;

create or replace function public.revoke_admin_2fa()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_session_id uuid;
begin
  if v_uid is null then
    return;
  end if;
  begin
    v_session_id := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  exception when others then
    v_session_id := null;
  end;
  if v_session_id is not null then
    delete from private.admin_2fa_sessions
    where session_id = v_session_id and user_id = v_uid;
  end if;
end;
$$;

revoke all on function public.revoke_admin_2fa() from public, anon;
grant execute on function public.revoke_admin_2fa() to authenticated;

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
