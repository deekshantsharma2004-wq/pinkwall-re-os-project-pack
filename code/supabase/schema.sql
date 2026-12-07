-- RE OS Pilot — Supabase schema (Route 2 pilot: one client = Pinkwall; client_id pattern ready).
-- How to run: Supabase dashboard → SQL Editor → paste this whole file and Run.
-- Then enter the Project URL + publishable (anon) key on the Connect screen. NEVER the secret/service key.
-- Shivaaye lesson: from the public form, anon only INSERTs (never upsert — no UPDATE privilege).

create table if not exists public.clients (
  id text primary key,
  name text not null,
  area text,
  plan text,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.agents (
  id text primary key,
  client_id text not null references public.clients(id),
  name text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id text primary key,
  client_id text not null references public.clients(id),
  branch_id text,
  name text not null,
  phone text not null,
  budget text default '',
  timeline text default '',
  property text default '',
  message text default '',
  source text default 'Website',
  stage text not null default 'New',
  agent_id text,
  score int default 0,
  -- Client-profile fields (staff-filled later; optional, never invented).
  email text,
  property_type text,
  preferred_area text,
  decision_maker text,
  loan_status text,
  tags text,
  created_at timestamptz not null default now(),
  last_call_at timestamptz,
  visit_at timestamptz,
  visit_status text,
  updated_at timestamptz not null default now()
);
create index if not exists leads_client_idx on public.leads (client_id, created_at desc);
create index if not exists leads_phone_idx on public.leads (client_id, phone);

create table if not exists public.lead_events (
  id bigint generated always as identity primary key,
  client_id text not null,
  lead_id text not null references public.leads(id),
  type text not null,
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.visits (
  id bigint generated always as identity primary key,
  client_id text not null,
  lead_id text not null references public.leads(id),
  visit_at timestamptz not null,
  status text not null default 'booked',
  created_at timestamptz not null default now()
);

create table if not exists public.feature_flags (
  client_id text not null,
  feature_key text not null,
  enabled boolean not null default true,
  updated_by text,
  updated_at timestamptz not null default now(),
  primary key (client_id, feature_key)
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  client_id text,
  who text,
  what text not null,
  created_at timestamptz not null default now()
);

-- Campaigns + spend entries (Integrations round, 6 Dec 2026 — money-control).
-- Phase 1 runs on manual spend entry; Meta/Google auto-spend arrives in Phase 2
-- after App Review. No fake spend is ever written by the app.
create table if not exists public.campaigns (
  id text primary key,
  client_id text not null references public.clients(id),
  name text not null,
  platform text not null default 'Meta',
  project text default '',
  budget_inr bigint not null default 0,
  start_date date,
  end_date date,
  status text not null default 'Draft',
  created_at timestamptz not null default now()
);
create index if not exists campaigns_client_idx on public.campaigns (client_id, created_at desc);

create table if not exists public.spend_entries (
  id text primary key,
  client_id text not null references public.clients(id),
  source text not null,
  campaign_id text references public.campaigns(id),
  project text,
  spend_date date not null,
  amount_inr bigint not null check (amount_inr > 0),
  kind text not null default 'ad', -- ad | package | whatsapp | offline | other
  note text,
  renewal_date date,
  created_at timestamptz not null default now()
);
create index if not exists spend_client_idx on public.spend_entries (client_id, spend_date desc);
create index if not exists spend_source_idx on public.spend_entries (client_id, source, spend_date desc);

-- Lead money fields (optional; filled by staff only, never invented).
alter table public.leads add column if not exists campaign_id text references public.campaigns(id);
alter table public.leads add column if not exists deal_value_inr bigint;
alter table public.leads add column if not exists lost_reason text;
alter table public.leads add column if not exists enquiry_at timestamptz;

-- Project prices: admin-set display prices (public information).
-- Pilot: prices are set locally in the panel; this table is ready for Phase B writes.
create table if not exists public.project_prices (
  client_id text not null,
  project_slug text not null,
  price_text text not null,
  updated_at timestamptz not null default now(),
  primary key (client_id, project_slug)
);

-- Pilot client seed
insert into public.clients (id, name, area, plan, status)
values ('pinkwall', 'Pinkwall Group', 'Jaipur', 'Full Lead OS', 'active')
on conflict (id) do nothing;

-- Row Level Security: anon can only INSERT (public form + activity sync).
-- Reading/updating happens after staff login (Phase B — Supabase Auth). Until then the dashboard runs on local data.
alter table public.leads enable row level security;
alter table public.lead_events enable row level security;
alter table public.visits enable row level security;
alter table public.clients enable row level security;
alter table public.agents enable row level security;
alter table public.feature_flags enable row level security;
alter table public.audit_log enable row level security;
alter table public.project_prices enable row level security;
alter table public.campaigns enable row level security;
alter table public.spend_entries enable row level security;

drop policy if exists "anon insert leads" on public.leads;
create policy "anon insert leads" on public.leads
  for insert to anon
  with check (client_id = 'pinkwall');

-- Append-only activity sync (pilot): events + visits for this client only.
-- NOTE: lead row UPDATEs (stage changes after first sync) are NOT possible with the anon key —
-- the events trail carries the activity; lead updates wait for Phase B staff auth.
drop policy if exists "anon insert lead_events" on public.lead_events;
create policy "anon insert lead_events" on public.lead_events
  for insert to anon
  with check (client_id = 'pinkwall');

drop policy if exists "anon insert visits" on public.visits;
create policy "anon insert visits" on public.visits
  for insert to anon
  with check (client_id = 'pinkwall');

-- Prices are public information — anyone may read them.
drop policy if exists "anon read project_prices" on public.project_prices;
create policy "anon read project_prices" on public.project_prices
  for select to anon
  using (client_id = 'pinkwall');

-- NOTE: anon has no access to the remaining tables (default deny).
-- Phase B adds staff JWT policies: read/update only on a client_id match.
