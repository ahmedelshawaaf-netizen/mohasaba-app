-- Mohasabak step 3 (2026-12-13): per-user progress sync + account-deletion requests.
-- Apply in Supabase SQL Editor (project eltlcrinktxtcckfpkrv). Safe to re-run.
-- The app works without this migration (local-only fallback); sync activates
-- automatically once these tables exist. No secrets in this file.

-- One row per (user, key): key = the app's local storage key
-- (e.g. mohasabaDone, mohasabaReadiness), value = its JSON content.
create table if not exists public.user_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.user_data enable row level security;

-- Own rows only: a signed-in user can read/write/delete ONLY their own data.
drop policy if exists user_data_select_own on public.user_data;
create policy user_data_select_own on public.user_data
  for select using (user_id = auth.uid());
drop policy if exists user_data_insert_own on public.user_data;
create policy user_data_insert_own on public.user_data
  for insert with check (user_id = auth.uid());
drop policy if exists user_data_update_own on public.user_data;
create policy user_data_update_own on public.user_data
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists user_data_delete_own on public.user_data;
create policy user_data_delete_own on public.user_data
  for delete using (user_id = auth.uid());

-- Account-deletion requests: the app deletes local + synced data itself and
-- tries Auth self-deletion; if that is not permitted with a user session, it
-- records a request here for the admin to execute (Authentication -> Users ->
-- delete, which cascades user_data via the FK above). Users can only create
-- and read their own request; nobody can update/delete via the API.
create table if not exists public.deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  email text,
  phone text,
  status text not null default 'pending',
  requested_at timestamptz not null default now()
);
alter table public.deletion_requests enable row level security;

drop policy if exists deletion_requests_insert_own on public.deletion_requests;
create policy deletion_requests_insert_own on public.deletion_requests
  for insert with check (user_id = auth.uid());
drop policy if exists deletion_requests_select_own on public.deletion_requests;
create policy deletion_requests_select_own on public.deletion_requests
  for select using (user_id = auth.uid());
-- No update/delete policies on purpose: only the dashboard/service role
-- processes requests (mark status done after deleting the auth user).

-- Fail-closed limits (2026-12-13 strict review): only the app's known sync
-- keys, bounded size. Prevents arbitrary key/value abuse of user_data.
do $$ begin
  alter table public.user_data add constraint user_data_key_whitelist check (
    key in ('mohasabaDone','mohasabaFavs','mohasabaSettings','mohasabaEnglishLevel',
            'mohasabaEnglishProgress','mohasabaInterviewReadiness','mohasabaReadiness',
            'mohasabaExpVerify','mohasabaCompanyProfile','mohasabaSeenExamQs',
            'mohasabaExpenses','mohasabaCalibration','mohasabaTeamRoster',
            'mohasabaTeamResults','mohasabaMistakes'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.user_data add constraint user_data_value_size
    check (pg_column_size(value) <= 1048576);
exception when duplicate_object then null; end $$;
