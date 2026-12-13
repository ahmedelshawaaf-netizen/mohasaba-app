-- Mohasabak FINAL step (v71, 2026-12-13): companies / roles / subscription.
-- Model (Ahmed-approved): ONE server, MANY companies, fully isolated — a user
-- only ever sees their own company; another company never appears. The manager
-- subscription is the paid part; employees/candidates join free under the
-- company via a single-use invite link. Role comes from the server membership,
-- never from a client PIN. FREE UNTIL INCOME: no payment integration, no
-- charges — plan state only, activated manually/trial by the admin.
--
-- Apply in Supabase SQL Editor (project eltlcrinktxtcckfpkrv), AFTER
-- 20261213_server_exam.sql. Idempotent: safe to re-run. No secrets here.
-- The app works without this migration (honest local/PIN fallback label);
-- server roles activate automatically once these objects exist.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- companies
-- Extends the companies table created by the server_exam migration.
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan text not null default 'trial',
  subscription_status text not null default 'trialing',
  created_at timestamptz not null default now()
);
alter table public.companies add column if not exists owner_id uuid;
alter table public.companies add column if not exists updated_at timestamptz not null default now();

-- --------------------------------------------------------------- memberships
-- Extends memberships from server_exam; adds the reviewer role + bookkeeping.
create table if not exists public.memberships (
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null,
  role text not null,
  primary key (company_id, user_id)
);
alter table public.memberships add column if not exists display_name text;
alter table public.memberships add column if not exists email text;
alter table public.memberships add column if not exists status text not null default 'active';
alter table public.memberships add column if not exists created_at timestamptz not null default now();
alter table public.memberships add column if not exists updated_at timestamptz not null default now();
-- Widen the role check to include reviewer (old constraint name from
-- server_exam's inline check; dropped and recreated idempotently).
alter table public.memberships drop constraint if exists memberships_role_check;
alter table public.memberships add constraint memberships_role_check
  check (role in ('manager','reviewer','employee','candidate'));
alter table public.memberships drop constraint if exists memberships_status_check;
alter table public.memberships add constraint memberships_status_check
  check (status in ('active','suspended'));

-- -------------------------------------------------------------- subscriptions
-- One row per company. plan free/trial/pro; status is state only — there is
-- NO payment provider, NO card, NO charge anywhere in this schema.
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null unique references public.companies(id) on delete cascade,
  plan text not null default 'trial' check (plan in ('free','trial','pro')),
  status text not null default 'trialing'
    check (status in ('trialing','active','past_due','canceled','expired')),
  seats int not null default 20 check (seats >= 0), -- non-manager members allowed
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  upgrade_interest_at timestamptz,       -- manager asked to upgrade (no payment)
  upgrade_interest_note text,
  activated_by text,                     -- 'trial-auto' | 'manual-admin'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------- invites
-- Single-use join links. Only the SHA-256 hash of the token is stored; the
-- plain token is returned once by create_invite and lives only in the link.
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  role text not null check (role in ('reviewer','employee','candidate')),
  token_hash text not null unique,
  label text,                            -- invitee name/label set by manager
  email text,
  expires_at timestamptz not null default (now() + interval '7 days'),
  used_at timestamptz,
  used_by uuid,
  revoked_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists invites_company_idx on public.invites(company_id);
create index if not exists memberships_user_idx on public.memberships(user_id);

-- Backfill a subscription row for companies that predate this migration.
insert into public.subscriptions (company_id, plan, status, seats, trial_ends_at, activated_by)
select c.id,
       case when c.plan in ('free','trial','pro') then c.plan else 'trial' end,
       case when c.subscription_status in ('trialing','active','past_due','canceled','expired')
            then c.subscription_status else 'trialing' end,
       20, now() + interval '14 days', 'trial-auto'
from public.companies c
on conflict (company_id) do nothing;

-- ------------------------------------------------------------- RLS helpers
-- SECURITY DEFINER so policies on memberships do not recurse into themselves.
create or replace function public.my_company_role(p_company uuid)
returns text language sql stable security definer set search_path = public as $$
  select role from public.memberships
  where company_id = p_company and user_id = auth.uid() and status = 'active'
$$;
revoke all on function public.my_company_role(uuid) from public, anon;
grant execute on function public.my_company_role(uuid) to authenticated;

-- ---------------------------------------------------------------------- RLS
-- Own-company only. NO direct insert/update/delete policies on any of these
-- tables: every write goes through the SECURITY DEFINER RPCs below, which
-- re-check the caller's role server-side. Cross-company rows are invisible.
alter table public.companies enable row level security;
alter table public.memberships enable row level security;
alter table public.subscriptions enable row level security;
alter table public.invites enable row level security;

drop policy if exists companies_member_read on public.companies;
create policy companies_member_read on public.companies for select
  using (public.my_company_role(id) is not null);

drop policy if exists memberships_self_read on public.memberships;
drop policy if exists memberships_own_company_read on public.memberships;
-- A member always sees their own membership. Manager/reviewer additionally
-- see the member list of THEIR company only. Employees/candidates never see
-- colleagues or any other company (no public ranking, no cross-visibility).
create policy memberships_own_company_read on public.memberships for select
  using (user_id = auth.uid()
         or public.my_company_role(company_id) in ('manager','reviewer'));

drop policy if exists subscriptions_member_read on public.subscriptions;
create policy subscriptions_member_read on public.subscriptions for select
  using (public.my_company_role(company_id) is not null);

drop policy if exists invites_manager_read on public.invites;
create policy invites_manager_read on public.invites for select
  using (public.my_company_role(company_id) = 'manager');

-- ---------------------------------------------------------------------- RPCs
-- Create my company on first manager entry: caller becomes manager, trial
-- plan starts (14 days, 20 seats). Idempotent per owner: a second call
-- returns the existing company instead of creating a duplicate.
create or replace function public.create_company(p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_company public.companies; v_sub public.subscriptions;
begin
  if v_uid is null then raise exception 'not-authenticated'; end if;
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

-- Manager-only: mint a single-use invite. Returns the plain token ONCE;
-- only its hash is stored. Role is employee/candidate/reviewer — manager
-- membership is never granted by invite.
create or replace function public.create_invite(p_company uuid, p_role text,
                                                p_label text default null,
                                                p_days int default 7)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_token text; v_invite public.invites;
begin
  if public.my_company_role(p_company) is distinct from 'manager' then
    raise exception 'manager-only';
  end if;
  if p_role not in ('reviewer','employee','candidate') then
    raise exception 'bad-role';
  end if;
  v_token := encode(gen_random_bytes(24), 'hex');
  insert into public.invites (company_id, role, token_hash, label, expires_at, created_by)
  values (p_company, p_role,
          encode(digest(v_token, 'sha256'), 'hex'),
          nullif(trim(coalesce(p_label, '')), ''),
          now() + make_interval(days => greatest(1, least(coalesce(p_days, 7), 30))),
          auth.uid())
  returning * into v_invite;
  return jsonb_build_object('invite_id', v_invite.id, 'token', v_token,
                            'role', v_invite.role, 'label', v_invite.label,
                            'expires_at', v_invite.expires_at);
end $$;

create or replace function public.revoke_invite(p_invite uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_company uuid;
begin
  select company_id into v_company from public.invites where id = p_invite;
  if v_company is null or public.my_company_role(v_company) is distinct from 'manager' then
    raise exception 'manager-only';
  end if;
  update public.invites set revoked_at = now()
   where id = p_invite and used_at is null and revoked_at is null;
  return jsonb_build_object('ok', true);
end $$;

-- Accept an invite after login: joins THAT company with THAT role. Checks
-- expiry / single-use / revocation / seat limit server-side. The invitee
-- learns nothing about any other company.
create or replace function public.accept_invite(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_invite public.invites;
        v_company public.companies; v_sub public.subscriptions;
        v_existing text; v_used int;
begin
  if v_uid is null then raise exception 'not-authenticated'; end if;
  -- Lock the invite row: concurrent accepts of the same token serialize,
  -- so single-use cannot be raced.
  select * into v_invite from public.invites
   where token_hash = encode(digest(trim(coalesce(p_token, '')), 'sha256'), 'hex')
   for update;
  if v_invite.id is null then raise exception 'invite-not-found'; end if;
  if v_invite.revoked_at is not null then raise exception 'invite-revoked'; end if;
  if v_invite.used_at is not null then raise exception 'invite-used'; end if;
  if v_invite.expires_at < now() then raise exception 'invite-expired'; end if;
  select role into v_existing from public.memberships
   where company_id = v_invite.company_id and user_id = v_uid;
  select * into v_company from public.companies where id = v_invite.company_id;
  -- Lock subscription row before seat counting: concurrent joins cannot
  -- both pass the seat check.
  select * into v_sub from public.subscriptions where company_id = v_invite.company_id for update;
  if v_existing is not null then
    -- Already a member of this company: do not consume the invite.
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

-- Manager expresses upgrade interest. NO payment is taken or requested;
-- activation is manual by the admin (activate_plan_manual below).
create or replace function public.request_upgrade(p_company uuid, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_sub public.subscriptions;
begin
  if public.my_company_role(p_company) is distinct from 'manager' then
    raise exception 'manager-only';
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

-- Manual/trial activation — ADMIN ONLY (SQL Editor / service role).
-- Example: select public.activate_plan_manual('<company-uuid>', 'pro', 'active', 50, now() + interval '30 days');
create or replace function public.activate_plan_manual(p_company uuid, p_plan text,
                                                       p_status text, p_seats int,
                                                       p_period_end timestamptz default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_sub public.subscriptions;
begin
  if p_plan not in ('free','trial','pro') then raise exception 'bad-plan'; end if;
  if p_status not in ('trialing','active','past_due','canceled','expired') then
    raise exception 'bad-status';
  end if;
  insert into public.subscriptions (company_id, plan, status, seats, current_period_end, activated_by)
  values (p_company, p_plan, p_status, greatest(0, coalesce(p_seats, 20)), p_period_end, 'manual-admin')
  on conflict (company_id) do update
    set plan = excluded.plan, status = excluded.status, seats = excluded.seats,
        current_period_end = excluded.current_period_end,
        activated_by = 'manual-admin', updated_at = now()
  returning * into v_sub;
  update public.companies set plan = p_plan, subscription_status = p_status, updated_at = now()
   where id = p_company;
  return jsonb_build_object('subscription', to_jsonb(v_sub));
end $$;

-- RPC permissions: signed-in users only; manual activation is admin-only.
revoke all on function public.create_company(text) from public, anon;
revoke all on function public.create_invite(uuid, text, text, int) from public, anon;
revoke all on function public.revoke_invite(uuid) from public, anon;
revoke all on function public.accept_invite(text) from public, anon;
revoke all on function public.request_upgrade(uuid, text) from public, anon;
revoke all on function public.activate_plan_manual(uuid, text, text, int, timestamptz)
  from public, anon, authenticated;
grant execute on function public.create_company(text) to authenticated;
grant execute on function public.create_invite(uuid, text, text, int) to authenticated;
grant execute on function public.revoke_invite(uuid) to authenticated;
grant execute on function public.accept_invite(text) to authenticated;
grant execute on function public.request_upgrade(uuid, text) to authenticated;
grant execute on function public.activate_plan_manual(uuid, text, text, int, timestamptz)
  to service_role;

-- Notes for later steps (not in this migration):
-- * exam_sessions / question_bank / exam_thresholds keep NO client policies
--   (server_exam migration) — company isolation there is enforced by the
--   mohasabak-exam Edge Function (service role), which must scope by the
--   caller's membership company_id.
-- * user_data stays own-rows-only (user_data_sync migration); candidate/team
--   records sync under the manager's own account, so another company can
--   never read them.
