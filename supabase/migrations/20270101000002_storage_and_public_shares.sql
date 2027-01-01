-- SIKU LAKO — Private Storage Bucket, Public Shares & Guestbook Messages
-- Version: 20270101000002
-- Principles:
--   - `user-media` bucket is private by default; paths strictly scoped to `{auth.uid()}/...`
--   - Public share tokens are stored as SHA-256 hashes (never plaintext tokens)
--   - Anonymous visitors NEVER read private tables; only explicitly allowed fields via RPC

-- 1. Private Storage bucket for user avatars, event covers, and memory photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'user-media',
  'user-media',
  false,
  15728640, -- 15 MiB limit
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "user_media_select_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'user-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "user_media_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'user-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "user_media_update_own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'user-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'user-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "user_media_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'user-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 2. Controlled Public Shares (server-side revocation & expiry)
create table if not exists public.public_shares (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid references public.events (id) on delete set null,
  public_token_hash text not null unique check (char_length(public_token_hash) = 64),
  visibility text not null default 'unlisted' check (visibility in ('private', 'unlisted', 'public')),
  allow_guestbook boolean not null default true,
  require_moderation boolean not null default true,
  -- Strict explicit snapshot of public fields approved by owner (no email, no account IDs)
  public_display_name text not null check (char_length(public_display_name) between 1 and 120),
  public_event_title text not null check (char_length(public_event_title) between 1 and 120),
  public_event_month smallint not null check (public_event_month between 1 and 12),
  public_event_day smallint not null check (public_event_day between 1 and 31),
  public_message text not null default '' check (char_length(public_message) <= 600),
  public_timezone text not null default 'UTC' check (char_length(public_timezone) <= 80),
  public_theme_id text not null default 'midnight-titanium' check (char_length(public_theme_id) <= 64),
  public_language text not null default 'fr' check (public_language in ('fr', 'en', 'sw')),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_public_shares_owner on public.public_shares (owner_user_id);
create index if not exists idx_public_shares_active
  on public.public_shares (public_token_hash)
  where revoked_at is null;

drop trigger if exists trg_public_shares_updated_at on public.public_shares;
create trigger trg_public_shares_updated_at
  before update on public.public_shares
  for each row execute function public.set_updated_at();

alter table public.public_shares enable row level security;

create policy "public_shares_select_own"
  on public.public_shares for select to authenticated
  using ((select auth.uid()) = owner_user_id);

create policy "public_shares_insert_own"
  on public.public_shares for insert to authenticated
  with check ((select auth.uid()) = owner_user_id);

create policy "public_shares_update_own"
  on public.public_shares for update to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy "public_shares_delete_own"
  on public.public_shares for delete to authenticated
  using ((select auth.uid()) = owner_user_id);

-- 3. Guestbook congratulation messages (moderated, zero IP retention)
create table if not exists public.guestbook_messages (
  id uuid primary key default gen_random_uuid(),
  share_id uuid not null references public.public_shares (id) on delete cascade,
  owner_user_id uuid not null references public.profiles (id) on delete cascade,
  author_display_name text not null default 'Anonyme' check (char_length(author_display_name) between 1 and 80),
  message_text text not null check (char_length(message_text) between 1 and 600),
  moderation_status text not null default 'pending' check (
    moderation_status in ('pending', 'approved', 'hidden', 'flagged')
  ),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_guestbook_share_status
  on public.guestbook_messages (share_id, moderation_status, created_at desc);

alter table public.guestbook_messages enable row level security;

create policy "guestbook_owner_select"
  on public.guestbook_messages for select to authenticated
  using ((select auth.uid()) = owner_user_id);

create policy "guestbook_owner_update"
  on public.guestbook_messages for update to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy "guestbook_owner_delete"
  on public.guestbook_messages for delete to authenticated
  using ((select auth.uid()) = owner_user_id);

-- Note: Public anonymous reads & guestbook submissions must go through dedicated
-- Edge Functions (`get-public-share`, `submit-guestbook-message`) with strict
-- token-hash lookup, revocation/expiry check, and rate limiting.
