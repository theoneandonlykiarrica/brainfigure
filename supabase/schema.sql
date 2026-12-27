-- Brainfigure persistent storage (Supabase)
create table if not exists public.decks (
  id text primary key,
  device_id text not null,
  name text not null,
  course text not null,
  created_at bigint not null,
  materials text not null default '',
  notes text,
  cards jsonb not null default '[]'::jsonb,
  oral_attempts jsonb not null default '[]'::jsonb
);

create table if not exists public.study_days (
  device_id text not null,
  day text not null,
  primary key (device_id, day)
);

alter table public.decks enable row level security;
alter table public.study_days enable row level security;

-- Enable Supabase Anonymous Sign-Ins before using sync. Remove the old
-- permissive policies when applying this file to an existing project.
drop policy if exists "anon access decks" on public.decks;
drop policy if exists "anon access study_days" on public.study_days;
drop policy if exists "owner access decks" on public.decks;
drop policy if exists "owner access study_days" on public.study_days;

create policy "owner access decks" on public.decks
  for all to authenticated
  using ((select auth.uid())::text = device_id)
  with check ((select auth.uid())::text = device_id);

-- Shared sync-key devices (hk-<hash>) are cross-device by design; the hash is the secret.
-- Drop before (re)create to keep file idempotent.
drop policy if exists "shared sync decks" on public.decks;
create policy "shared sync decks" on public.decks
  for all to authenticated
  using (device_id like 'hk-%')
  with check (device_id like 'hk-%');

create policy "owner access study_days" on public.study_days
  for all to authenticated
  using ((select auth.uid())::text = device_id)
  with check ((select auth.uid())::text = device_id);

drop policy if exists "shared sync study_days" on public.study_days;
create policy "shared sync study_days" on public.study_days
  for all to authenticated
  using (device_id like 'hk-%')
  with check (device_id like 'hk-%');
