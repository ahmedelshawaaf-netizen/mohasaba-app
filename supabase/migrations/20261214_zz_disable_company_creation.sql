-- Ahmed decision 2026-12-14: temporarily disable new company creation for
-- everyone until candidate-role escalation, result leakage, and live
-- two-company isolation are closed and proven.
--
-- Existing companies, memberships, subscriptions, invites, and user data are
-- intentionally untouched. This migration only replaces the creation RPC
-- with a fail-closed stub and removes execute permission from API roles.
-- The zz suffix keeps it after the companies/roles and hardening migrations
-- when migrations are applied in filename order.
--
-- To re-enable later, restore the reviewed create_company implementation
-- from 20261214_sql_injection_hardening.sql and grant execute only to
-- authenticated, after Ahmed approves reopening.

create or replace function public.create_company(p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  raise exception 'company-creation-disabled'
    using errcode = 'P0001',
          hint = 'Company creation is temporarily disabled.';
end;
$$;

revoke all on function public.create_company(text) from public, anon, authenticated;
