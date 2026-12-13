-- Mohasabak SQL/PostgREST injection hardening (2026-12-14).
-- LOCAL PROPOSAL ONLY: do not apply to Supabase, and do not change server
-- permissions, until Ahmed reviews and explicitly approves this migration.
--
-- Existing RPCs already use typed PL/pgSQL parameters and contain no dynamic
-- SQL (no EXECUTE/format-built statements). This migration adds defense in
-- depth: bounded text, least-privilege table grants, and fixed search paths.
-- It is idempotent where PostgreSQL allows and assumes the 20261213
-- migrations have already created the tables/functions.

-- ---------------------------------------------------------------- validation
-- Bounded user-controlled text. Constraints reject oversized/abusive values
-- even if a future client or RPC forgets validation.
alter table public.companies drop constraint if exists companies_name_bounded;
alter table public.companies add constraint companies_name_bounded
    check (char_length(trim(name)) between 1 and 120) not valid;

alter table public.memberships drop constraint if exists memberships_display_name_bounded;
alter table public.memberships add constraint memberships_display_name_bounded
    check (display_name is null or char_length(display_name) <= 120) not valid;

alter table public.memberships drop constraint if exists memberships_email_bounded;
alter table public.memberships add constraint memberships_email_bounded
    check (email is null or char_length(email) <= 254) not valid;

alter table public.invites drop constraint if exists invites_token_hash_sha256;
alter table public.invites add constraint invites_token_hash_sha256
    check (token_hash ~ '^[0-9a-f]{64}$') not valid;

alter table public.invites drop constraint if exists invites_label_bounded;
alter table public.invites add constraint invites_label_bounded
    check (label is null or char_length(label) <= 120) not valid;

alter table public.invites drop constraint if exists invites_email_bounded;
alter table public.invites add constraint invites_email_bounded
    check (email is null or char_length(email) <= 254) not valid;

alter table public.subscriptions drop constraint if exists subscriptions_note_bounded;
alter table public.subscriptions add constraint subscriptions_note_bounded
    check (upgrade_interest_note is null or char_length(upgrade_interest_note) <= 500) not valid;

alter table public.deletion_requests drop constraint if exists deletion_requests_contact_bounded;
alter table public.deletion_requests add constraint deletion_requests_contact_bounded
    check ((email is null or char_length(email) <= 254)
       and (phone is null or char_length(phone) <= 32)
       and status in ('pending', 'done', 'rejected')) not valid;

alter table public.question_bank drop constraint if exists question_bank_bounded;
alter table public.question_bank add constraint question_bank_bounded
    check (char_length(id) between 1 and 80
       and char_length(bank) between 1 and 40
       and (role_key is null or char_length(role_key) <= 40)
       and (country is null or char_length(country) <= 40)
       and (topic is null or char_length(topic) <= 120)
       and char_length(question) between 1 and 2000
       and jsonb_typeof(options) = 'array'
       and jsonb_array_length(options) between 3 and 4
       and answer >= 0 and answer < jsonb_array_length(options)) not valid;

alter table public.exam_sessions drop constraint if exists exam_sessions_bounded;
alter table public.exam_sessions add constraint exam_sessions_bounded
    check ((claimed_years is null or claimed_years in (1, 3, 5, 10))
       and jsonb_typeof(question_ids) = 'array'
       and jsonb_array_length(question_ids) between 1 and 40
       and jsonb_typeof(answer_map) = 'object'
       and pg_column_size(answer_map) <= 16384) not valid;

-- ---------------------------------------------------------- least privilege
-- RLS is necessary but not sufficient: remove broad table privileges first,
-- then grant only the operations the client actually uses. Writes to company
-- tables remain RPC-only. Question bank, thresholds, and exam sessions get
-- no anon/authenticated table privileges at all; only the Edge Function's
-- service role reaches them, after its own membership/rate checks.
revoke all on table public.companies from public, anon, authenticated;
revoke all on table public.memberships from public, anon, authenticated;
revoke all on table public.subscriptions from public, anon, authenticated;
revoke all on table public.invites from public, anon, authenticated;
revoke all on table public.user_data from public, anon, authenticated;
revoke all on table public.deletion_requests from public, anon, authenticated;
revoke all on table public.question_bank from public, anon, authenticated;
revoke all on table public.exam_thresholds from public, anon, authenticated;
revoke all on table public.exam_sessions from public, anon, authenticated;

grant select on table public.companies to authenticated;
grant select on table public.memberships to authenticated;
grant select (id, company_id, plan, status, seats, trial_ends_at, current_period_end, upgrade_interest_at, activated_by, created_at, updated_at) on table public.subscriptions to authenticated;
grant select (id, company_id, role, label, email, expires_at, used_at, used_by, revoked_at, created_by, created_at) on table public.invites to authenticated;
grant select, insert, update, delete on table public.user_data to authenticated;
grant select, insert on table public.deletion_requests to authenticated;
-- Deliberately no grants on question_bank / exam_thresholds / exam_sessions.

-- RLS stays enabled on every client-reachable table.
alter table public.companies enable row level security;
alter table public.memberships enable row level security;
alter table public.subscriptions enable row level security;
alter table public.invites enable row level security;
alter table public.user_data enable row level security;
alter table public.deletion_requests enable row level security;
alter table public.question_bank enable row level security;
alter table public.exam_thresholds enable row level security;
alter table public.exam_sessions enable row level security;

-- ------------------------------------------------------------- RPC hardening
-- Fixed search paths for SECURITY DEFINER functions. pg_temp is listed last
-- explicitly so a temporary object can never shadow public/extensions.
alter function public.my_company_role(uuid)
  set search_path = public, extensions, pg_temp;
alter function public.create_company(text)
  set search_path = public, extensions, pg_temp;
alter function public.create_invite(uuid, text, text, int)
  set search_path = public, extensions, pg_temp;
alter function public.revoke_invite(uuid)
  set search_path = public, extensions, pg_temp;
alter function public.accept_invite(text)
  set search_path = public, extensions, pg_temp;
alter function public.request_upgrade(uuid, text)
  set search_path = public, extensions, pg_temp;
alter function public.activate_plan_manual(uuid, text, text, int, timestamptz)
  set search_path = public, extensions, pg_temp;

-- Re-assert function execution privileges: signed-in users only for app RPCs,
-- service role only for manual plan activation, nobody via PUBLIC/anon.
revoke all on function public.my_company_role(uuid) from public, anon;
revoke all on function public.create_company(text) from public, anon;
revoke all on function public.create_invite(uuid, text, text, int) from public, anon;
revoke all on function public.revoke_invite(uuid) from public, anon;
revoke all on function public.accept_invite(text) from public, anon;
revoke all on function public.request_upgrade(uuid, text) from public, anon;
revoke all on function public.activate_plan_manual(uuid, text, text, int, timestamptz)
  from public, anon, authenticated;

grant execute on function public.my_company_role(uuid) to authenticated;
grant execute on function public.create_company(text) to authenticated;
grant execute on function public.create_invite(uuid, text, text, int) to authenticated;
grant execute on function public.revoke_invite(uuid) to authenticated;
grant execute on function public.accept_invite(text) to authenticated;
grant execute on function public.request_upgrade(uuid, text) to authenticated;
grant execute on function public.activate_plan_manual(uuid, text, text, int, timestamptz)
  to service_role;


-- ------------------------------------------------- durable defaults & schemas
-- Future objects must not silently regain broad Supabase defaults.
alter default privileges in schema public revoke all on tables from public, anon, authenticated;
alter default privileges in schema public revoke all on functions from public, anon, authenticated;
alter default privileges in schema public revoke all on sequences from public, anon, authenticated;
revoke create on schema public from public, anon, authenticated;
revoke create on schema extensions from public, anon, authenticated;

-- Deletion requests: client may only create its own PENDING request.
drop policy if exists deletion_requests_insert_own on public.deletion_requests;
create policy deletion_requests_insert_own on public.deletion_requests
  for insert with check (
    user_id = auth.uid() and status = 'pending'
    and (email is null or char_length(email) <= 254)
    and (phone is null or char_length(phone) <= 32));

-- ------------------------------------------------------- atomic exam session
alter table public.exam_sessions add column if not exists bank text;
update public.exam_sessions set bank = case when company_id is not null then 'exp' else 'lesson' end
 where bank is null;
create index if not exists exam_sessions_user_bank_created_idx
  on public.exam_sessions(user_id, bank, created_at desc);

create or replace function public.start_exam_session(
  p_user uuid, p_company uuid, p_bank text, p_role text,
  p_claimed_years int, p_question_ids jsonb, p_answer_map jsonb)
returns jsonb language plpgsql security definer
set search_path = public, extensions, pg_temp as $$
declare v_id uuid; v_recent int; v_limit int;
begin
  if p_user is null or p_bank not in ('exp','lesson','entries','cma','ready') then
    raise exception 'bad-session-input';
  end if;
  if p_bank = 'exp' and p_company is null then raise exception 'company-required'; end if;
  if p_claimed_years is not null and p_claimed_years not in (1,3,5,10) then
    raise exception 'bad-claimed-years';
  end if;
  if jsonb_typeof(p_question_ids) <> 'array'
     or jsonb_array_length(p_question_ids) not between 5 and 40
     or jsonb_typeof(p_answer_map) <> 'object'
     or pg_column_size(p_answer_map) > 16384 then
    raise exception 'bad-session-input';
  end if;
  -- Serialize starts for this user/bank/company: count + active check +
  -- insert are one transaction, so parallel starts cannot race the limit.
  perform pg_advisory_xact_lock(hashtextextended(
    p_user::text || ':' || p_bank || ':' || coalesce(p_company::text, ''), 0));
  v_limit := case when p_bank = 'exp' then 5 else 20 end;
  select count(*) into v_recent from public.exam_sessions
   where user_id = p_user and bank = p_bank
     and (p_company is null or company_id = p_company)
     and created_at > now() - interval '1 hour';
  if v_recent >= v_limit then raise exception 'rate-limit'; end if;
  if p_bank = 'exp' and exists (
    select 1 from public.exam_sessions
     where user_id = p_user and company_id = p_company and bank = 'exp'
       and submitted_at is null and created_at > now() - interval '2 hours') then
    raise exception 'active-session-exists';
  end if;
  insert into public.exam_sessions
    (user_id, company_id, bank, role_key, claimed_years, question_ids, answer_map)
  values (p_user, p_company, p_bank, p_role, p_claimed_years, p_question_ids, p_answer_map)
  returning id into v_id;
  return jsonb_build_object('session_id', v_id);
end $$;
revoke all on function public.start_exam_session(uuid, uuid, text, text, int, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.start_exam_session(uuid, uuid, text, text, int, jsonb, jsonb)
  to service_role;

-- ------------------------------------------- RPC input bounds + race fixes
create or replace function public.create_company(p_name text)
returns jsonb language plpgsql security definer
set search_path = public, extensions, pg_temp as $$
declare v_uid uuid := auth.uid(); v_company public.companies; v_sub public.subscriptions;
begin
  if v_uid is null then raise exception 'not-authenticated'; end if;
  if p_name is not null and char_length(trim(p_name)) > 120 then
    raise exception 'company-name-too-long';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('create-company:' || v_uid::text, 0));
  select c.* into v_company from public.companies c
    join public.memberships m on m.company_id = c.id
   where m.user_id = v_uid and m.role = 'manager' and m.status = 'active'
   order by c.created_at limit 1;
  if v_company.id is null then
    insert into public.companies (name, plan, subscription_status, owner_id)
    values (coalesce(nullif(trim(p_name), ''), 'شركتي'), 'trial', 'trialing', v_uid)
    returning * into v_company;
    insert into public.memberships (company_id, user_id, role, email)
    values (v_company.id, v_uid, 'manager',
            (select email from auth.users where id = v_uid));
    insert into public.subscriptions (company_id, plan, status, seats, trial_ends_at, activated_by)
    values (v_company.id, 'trial', 'trialing', 20, now() + interval '14 days', 'trial-auto')
    on conflict (company_id) do nothing;
  end if;
  select * into v_sub from public.subscriptions where company_id = v_company.id;
  return jsonb_build_object('company', to_jsonb(v_company), 'role', 'manager',
                            'subscription', to_jsonb(v_sub));
end $$;

create or replace function public.create_invite(p_company uuid, p_role text,
                                                p_label text default null,
                                                p_days int default 7)
returns jsonb language plpgsql security definer
set search_path = public, extensions, pg_temp as $$
declare v_token text; v_invite public.invites;
begin
  if public.my_company_role(p_company) is distinct from 'manager' then
    raise exception 'manager-only';
  end if;
  if p_role not in ('reviewer','employee','candidate') then
    raise exception 'bad-role';
  end if;
  if p_label is not null and char_length(trim(p_label)) > 120 then
    raise exception 'label-too-long';
  end if;
  v_token := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.invites (company_id, role, token_hash, label, expires_at, created_by)
  values (p_company, p_role,
          encode(extensions.digest(v_token, 'sha256'), 'hex'),
          nullif(trim(coalesce(p_label, '')), ''),
          now() + make_interval(days => greatest(1, least(coalesce(p_days, 7), 30))),
          auth.uid())
  returning * into v_invite;
  return jsonb_build_object('invite_id', v_invite.id, 'token', v_token,
                            'role', v_invite.role, 'label', v_invite.label,
                            'expires_at', v_invite.expires_at);
end $$;

create or replace function public.accept_invite(p_token text)
returns jsonb language plpgsql security definer
set search_path = public, extensions, pg_temp as $$
declare v_uid uuid := auth.uid(); v_invite public.invites;
        v_company public.companies; v_sub public.subscriptions;
        v_existing text; v_existing_status text; v_used int;
begin
  if v_uid is null then raise exception 'not-authenticated'; end if;
  if p_token is null or char_length(trim(p_token)) not between 16 and 128 then
    raise exception 'invite-not-found';
  end if;
  select * into v_invite from public.invites
   where token_hash = encode(extensions.digest(trim(p_token), 'sha256'), 'hex')
   for update;
  if v_invite.id is null then raise exception 'invite-not-found'; end if;
  if v_invite.revoked_at is not null then raise exception 'invite-revoked'; end if;
  if v_invite.used_at is not null then raise exception 'invite-used'; end if;
  if v_invite.expires_at < now() then raise exception 'invite-expired'; end if;
  select role, status into v_existing, v_existing_status from public.memberships
   where company_id = v_invite.company_id and user_id = v_uid;
  if v_existing is not null and v_existing_status is distinct from 'active' then
    raise exception 'membership-suspended';
  end if;
  select * into v_company from public.companies where id = v_invite.company_id;
  select * into v_sub from public.subscriptions where company_id = v_invite.company_id for update;
  if v_existing is not null then
    return jsonb_build_object('company', to_jsonb(v_company), 'role', v_existing,
                              'subscription', to_jsonb(v_sub), 'already_member', true);
  end if;
  if v_sub.id is not null then
    select count(*) into v_used from public.memberships
     where company_id = v_invite.company_id and role <> 'manager' and status = 'active';
    if v_used >= v_sub.seats then raise exception 'seats-full'; end if;
  end if;
  insert into public.memberships (company_id, user_id, role, display_name, email)
  values (v_invite.company_id, v_uid, v_invite.role, v_invite.label,
          (select email from auth.users where id = v_uid));
  update public.invites set used_at = now(), used_by = v_uid
   where id = v_invite.id and used_at is null and revoked_at is null;
  if not found then raise exception 'invite-used'; end if;
  return jsonb_build_object('company', to_jsonb(v_company), 'role', v_invite.role,
                            'subscription', to_jsonb(v_sub), 'already_member', false);
end $$;

create or replace function public.request_upgrade(p_company uuid, p_note text default null)
returns jsonb language plpgsql security definer
set search_path = public, extensions, pg_temp as $$
declare v_sub public.subscriptions;
begin
  if public.my_company_role(p_company) is distinct from 'manager' then
    raise exception 'manager-only';
  end if;
  if p_note is not null and char_length(trim(p_note)) > 500 then
    raise exception 'note-too-long';
  end if;
  update public.subscriptions
     set upgrade_interest_at = now(),
         upgrade_interest_note = nullif(trim(coalesce(p_note, '')), ''),
         updated_at = now()
   where company_id = p_company
  returning * into v_sub;
  if v_sub.id is null then raise exception 'no-subscription'; end if;
  return jsonb_build_object('subscription', to_jsonb(v_sub));
end $$;

-- Re-assert execute privileges after CREATE OR REPLACE.
revoke all on function public.create_company(text) from public, anon;
revoke all on function public.create_invite(uuid, text, text, int) from public, anon;
revoke all on function public.accept_invite(text) from public, anon;
revoke all on function public.request_upgrade(uuid, text) from public, anon;
grant execute on function public.create_company(text) to authenticated;
grant execute on function public.create_invite(uuid, text, text, int) to authenticated;
grant execute on function public.accept_invite(text) to authenticated;
grant execute on function public.request_upgrade(uuid, text) to authenticated;

-- Preflight before VALIDATE CONSTRAINT (run manually, fix rows, then validate):
-- select count(*) from public.companies where char_length(trim(name)) not between 1 and 120;
-- select count(*) from public.question_bank where jsonb_array_length(options) not between 3 and 4;
-- select count(*) from public.invites where token_hash !~ '^[0-9a-f]{64}$';

-- Not included, deliberately:
-- * No WAF: GitHub Pages + Supabase free tier here has no project-controlled
--   WAF rule set to configure from this repo. Do not claim WAF protection.
-- * No durable OTP/invite/sync rate-limit table in this migration. Exam
--   starts are counted in exam_sessions and AI calls have an in-memory brake;
--   durable cross-instance limits need a separate approved design.
-- * The exam Edge Function still uses the service role, which bypasses RLS.
--   Replacing it with a narrowly-scoped database role/RPC set is a server
--   permission change requiring Ahmed's explicit approval and live testing.
