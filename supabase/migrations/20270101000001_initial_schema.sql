-- SIKU LAKO — Initial Cloud Schema & Row Level Security (PostgreSQL / Supabase)
-- Version: 20270101000001
-- Principles:
--   - Local-first compatible (stable UUIDs, optimistic concurrency `version`, tombstones `deleted_at`)
--   - Strict owner-only RLS using `(select auth.uid())` — NEVER `user_metadata`
--   - Demo Mode records MUST never be written to these tables

create extension if not exists pgcrypto;

-- Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

-- 1. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 120),
  city text not null default '' check (char_length(city) <= 120),
  avatar_path text check (avatar_path is null or char_length(avatar_path) <= 512),
  language text not null default 'fr' check (language in ('fr', 'en', 'sw')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "profiles_delete_own"
  on public.profiles for delete to authenticated
  using ((select auth.uid()) = id);

-- 2. Events (birthdays & celebrations)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  slug text not null check (char_length(slug) <= 120),
  first_name text check (first_name is null or char_length(first_name) <= 80),
  last_name text check (last_name is null or char_length(last_name) <= 80),
  full_name text not null check (char_length(full_name) between 1 and 120),
  event_title text not null default 'Anniversaire' check (char_length(event_title) between 1 and 120),
  event_month smallint not null check (event_month between 1 and 12),
  event_day smallint not null check (event_day between 1 and 31),
  birth_year smallint check (birth_year is null or birth_year between 1900 and 2200),
  event_date date generated always as (
    make_date(coalesce(birth_year, 2000)::int, event_month::int, least(event_day::int, 28))
  ) stored,
  personal_message text not null default '' check (char_length(personal_message) <= 1000),
  language text not null default 'fr' check (language in ('fr', 'en', 'sw')),
  timezone text not null default 'UTC' check (char_length(timezone) <= 80),
  avatar_path text check (avatar_path is null or char_length(avatar_path) <= 512),
  cover_mode text not null default 'official' check (cover_mode in ('official', 'custom')),
  cover_path text check (cover_path is null or char_length(cover_path) <= 512),
  reminder_enabled boolean not null default false,
  reminder_days_7 boolean not null default true,
  reminder_days_3 boolean not null default true,
  reminder_days_1 boolean not null default true,
  reminder_day_of boolean not null default true,
  version integer not null default 1 check (version >= 1),
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint events_user_slug_unique unique (user_id, slug)
);

create index if not exists idx_events_user_active
  on public.events (user_id, updated_at desc)
  where deleted_at is null;

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

alter table public.events enable row level security;

create policy "events_select_own"
  on public.events for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "events_insert_own"
  on public.events for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "events_update_own"
  on public.events for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "events_delete_own"
  on public.events for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Memories (media files stored separately in private Supabase Storage bucket)
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null default '' check (char_length(title) <= 120),
  description text not null default '' check (char_length(description) <= 1000),
  memory_date date not null default current_date,
  category text not null default 'other' check (
    category in ('celebration', 'family', 'friends', 'milestone', 'travel', 'other')
  ),
  sort_order integer not null default 0 check (sort_order >= 0),
  media_path text not null check (char_length(media_path) between 1 and 512),
  thumbnail_path text check (thumbnail_path is null or char_length(thumbnail_path) <= 512),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes integer not null default 0 check (file_size_bytes >= 0 and file_size_bytes <= 15728640),
  width integer not null default 0 check (width >= 0),
  height integer not null default 0 check (height >= 0),
  allow_share boolean not null default true,
  allow_download boolean not null default false,
  version integer not null default 1 check (version >= 1),
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_memories_user_event
  on public.memories (user_id, event_id, sort_order)
  where deleted_at is null;

drop trigger if exists trg_memories_updated_at on public.memories;
create trigger trg_memories_updated_at
  before update on public.memories
  for each row execute function public.set_updated_at();

alter table public.memories enable row level security;

create policy "memories_select_own"
  on public.memories for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "memories_insert_own"
  on public.memories for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "memories_update_own"
  on public.memories for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "memories_delete_own"
  on public.memories for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Wishes (private owner-side wishes wall items)
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 80),
  relationship text check (relationship is null or char_length(relationship) <= 80),
  message text not null check (char_length(message) between 1 and 1000),
  visible boolean not null default true,
  version integer not null default 1 check (version >= 1),
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wishes_user_event
  on public.wishes (user_id, event_id, created_at desc)
  where deleted_at is null;

drop trigger if exists trg_wishes_updated_at on public.wishes;
create trigger trg_wishes_updated_at
  before update on public.wishes
  for each row execute function public.set_updated_at();

alter table public.wishes enable row level security;

create policy "wishes_select_own"
  on public.wishes for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "wishes_insert_own"
  on public.wishes for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "wishes_update_own"
  on public.wishes for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "wishes_delete_own"
  on public.wishes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Theme preferences (1:1 per user)
create table if not exists public.theme_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  theme_id text not null default 'midnight-titanium' check (char_length(theme_id) <= 64),
  custom_bg text not null default '#071426' check (custom_bg ~ '^#[0-9a-fA-F]{6}$'),
  custom_surface text not null default '#0d223b' check (custom_surface ~ '^#[0-9a-fA-F]{6}$'),
  custom_text text not null default '#f2f5f8' check (custom_text ~ '^#[0-9a-fA-F]{6}$'),
  custom_accent text not null default '#d9e0e7' check (custom_accent ~ '^#[0-9a-fA-F]{6}$'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_theme_preferences_updated_at on public.theme_preferences;
create trigger trg_theme_preferences_updated_at
  before update on public.theme_preferences
  for each row execute function public.set_updated_at();

alter table public.theme_preferences enable row level security;

create policy "theme_preferences_select_own"
  on public.theme_preferences for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "theme_preferences_insert_own"
  on public.theme_preferences for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "theme_preferences_update_own"
  on public.theme_preferences for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "theme_preferences_delete_own"
  on public.theme_preferences for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Devices & sync metadata
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null default 'Appareil' check (char_length(label) <= 100),
  last_seen_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_devices_user_id on public.devices (user_id);

alter table public.devices enable row level security;

create policy "devices_select_own"
  on public.devices for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "devices_insert_own"
  on public.devices for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "devices_update_own"
  on public.devices for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "devices_delete_own"
  on public.devices for delete to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.sync_metadata (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  last_sync_at timestamptz,
  schema_version integer not null default 3 check (schema_version >= 1),
  migration_key text check (migration_key is null or char_length(migration_key) <= 128),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_sync_metadata_updated_at on public.sync_metadata;
create trigger trg_sync_metadata_updated_at
  before update on public.sync_metadata
  for each row execute function public.set_updated_at();

alter table public.sync_metadata enable row level security;

create policy "sync_metadata_select_own"
  on public.sync_metadata for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "sync_metadata_insert_own"
  on public.sync_metadata for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "sync_metadata_update_own"
  on public.sync_metadata for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "sync_metadata_delete_own"
  on public.sync_metadata for delete to authenticated
  using ((select auth.uid()) = user_id);
