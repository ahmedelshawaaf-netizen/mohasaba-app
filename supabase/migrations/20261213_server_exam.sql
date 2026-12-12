-- Mohasabak server exam: question bank + thresholds live ONLY on server.
-- Direct client access to bank/thresholds/sessions is denied by RLS (no policies);
-- only the mohasabak-exam Edge Function (service role) reads/writes them.
create table if not exists public.companies(id uuid primary key default gen_random_uuid(), name text not null, plan text not null default 'free', subscription_status text not null default 'trial', created_at timestamptz default now());
create table if not exists public.memberships(company_id uuid references public.companies(id) on delete cascade, user_id uuid not null, role text not null check(role in ('manager','employee','candidate')), primary key(company_id,user_id));
create table if not exists public.question_bank(id text primary key, bank text not null, role_key text, country text, topic text, question text not null, options jsonb not null, answer int not null, why text, band int, kind text, active boolean default true);
create table if not exists public.exam_thresholds(claimed_years int primary key, overall int not null, band int not null, depth int not null, label text not null);
create table if not exists public.exam_sessions(id uuid primary key default gen_random_uuid(), user_id uuid, company_id uuid references public.companies(id), role_key text, claimed_years int, question_ids jsonb not null, answer_map jsonb not null, score jsonb, created_at timestamptz default now(), submitted_at timestamptz);
alter table public.companies enable row level security;
alter table public.memberships enable row level security;
alter table public.question_bank enable row level security;
alter table public.exam_thresholds enable row level security;
alter table public.exam_sessions enable row level security;
-- Members see only their own company/membership; bank, thresholds, sessions: no client policies = invisible.
drop policy if exists companies_member_read on public.companies;
create policy companies_member_read on public.companies for select using (exists(select 1 from public.memberships m where m.company_id=id and m.user_id=auth.uid()));
drop policy if exists memberships_self_read on public.memberships;
create policy memberships_self_read on public.memberships for select using (user_id=auth.uid());
insert into public.exam_thresholds values (1,35,60,25,'سنة واحدة'),(3,48,50,38,'3 سنوات'),(5,62,50,63,'5 سنوات'),(10,78,50,88,'10 سنوات فأكثر')
on conflict (claimed_years) do update set overall=excluded.overall,band=excluded.band,depth=excluded.depth,label=excluded.label;
