-- ============================================================================
-- EPN Lead Finder — PostgreSQL schema (Supabase)
--
-- Run this in the Supabase SQL editor (or via `supabase db push`) on a fresh
-- project. It creates all tables, indexes, triggers, and Row-Level Security
-- policies. RLS ensures every user can only ever read/write their OWN data.
-- ============================================================================

-- Required for gen_random_uuid()
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- profiles  (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id                       uuid primary key references auth.users (id) on delete cascade,
  full_name                text,
  company_name             text,
  role                     text,
  default_target_audience  text,
  default_state            text,
  outreach_signature       text,
  export_include_notes     boolean not null default true,
  created_at               timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- lead_searches
-- ----------------------------------------------------------------------------
create table if not exists public.lead_searches (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  search_name        text not null,
  target_type        text,
  industry_keywords  text,
  location_city      text,
  location_state     text,
  location_zip       text,
  source_type        text not null default 'mock',
  min_score          integer not null default 0 check (min_score between 0 and 100),
  created_at         timestamptz not null default now()
);
create index if not exists lead_searches_user_idx on public.lead_searches (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- leads
-- ----------------------------------------------------------------------------
create table if not exists public.leads (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  search_id      uuid references public.lead_searches (id) on delete set null,
  business_name  text not null,
  owner_name     text,
  title          text,
  website        text,
  email          text,
  phone          text,
  city           text,
  state          text,
  zip            text,
  industry       text,
  source_name    text,
  source_url     text,
  linkedin_url   text,
  facebook_url   text,
  instagram_url  text,
  lead_score     integer not null default 0 check (lead_score between 0 and 100),
  status         text not null default 'New',
  tags           text[] not null default '{}',
  notes          text,
  outreach_note  text,
  opt_out        boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists leads_user_idx on public.leads (user_id, created_at desc);
create index if not exists leads_user_status_idx on public.leads (user_id, status);
create index if not exists leads_user_score_idx on public.leads (user_id, lead_score desc);
create index if not exists leads_search_idx on public.leads (search_id);

-- ----------------------------------------------------------------------------
-- lead_lists  +  lead_list_items
-- ----------------------------------------------------------------------------
create table if not exists public.lead_lists (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  list_name    text not null,
  description  text,
  created_at   timestamptz not null default now()
);
create index if not exists lead_lists_user_idx on public.lead_lists (user_id, created_at desc);

create table if not exists public.lead_list_items (
  id          uuid primary key default gen_random_uuid(),
  list_id     uuid not null references public.lead_lists (id) on delete cascade,
  lead_id     uuid not null references public.leads (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (list_id, lead_id)
);
create index if not exists lead_list_items_list_idx on public.lead_list_items (list_id);
create index if not exists lead_list_items_lead_idx on public.lead_list_items (lead_id);

-- ----------------------------------------------------------------------------
-- activity_log
-- ----------------------------------------------------------------------------
create table if not exists public.activity_log (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  lead_id      uuid references public.leads (id) on delete set null,
  action_type  text not null,
  action_note  text,
  created_at   timestamptz not null default now()
);
create index if not exists activity_log_user_idx on public.activity_log (user_id, created_at desc);
create index if not exists activity_log_lead_idx on public.activity_log (lead_id, created_at desc);

-- ============================================================================
-- Triggers
-- ============================================================================

-- Keep leads.updated_at fresh.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- Auto-create a profile row when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, company_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'company_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Row-Level Security
-- Every table is owner-scoped via user_id (or via parent ownership for
-- lead_list_items). Service-role bypasses RLS for trusted server operations.
-- ============================================================================

alter table public.profiles        enable row level security;
alter table public.lead_searches   enable row level security;
alter table public.leads           enable row level security;
alter table public.lead_lists      enable row level security;
alter table public.lead_list_items enable row level security;
alter table public.activity_log    enable row level security;

-- profiles --------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- lead_searches ---------------------------------------------------------------
drop policy if exists "lead_searches_all_own" on public.lead_searches;
create policy "lead_searches_all_own" on public.lead_searches
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- leads -----------------------------------------------------------------------
drop policy if exists "leads_all_own" on public.leads;
create policy "leads_all_own" on public.leads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- lead_lists ------------------------------------------------------------------
drop policy if exists "lead_lists_all_own" on public.lead_lists;
create policy "lead_lists_all_own" on public.lead_lists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- lead_list_items (ownership derived from the parent list) ---------------------
drop policy if exists "lead_list_items_select_own" on public.lead_list_items;
create policy "lead_list_items_select_own" on public.lead_list_items
  for select using (
    exists (
      select 1 from public.lead_lists l
      where l.id = lead_list_items.list_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "lead_list_items_insert_own" on public.lead_list_items;
create policy "lead_list_items_insert_own" on public.lead_list_items
  for insert with check (
    exists (
      select 1 from public.lead_lists l
      where l.id = lead_list_items.list_id and l.user_id = auth.uid()
    )
    and exists (
      select 1 from public.leads ld
      where ld.id = lead_list_items.lead_id and ld.user_id = auth.uid()
    )
  );

drop policy if exists "lead_list_items_delete_own" on public.lead_list_items;
create policy "lead_list_items_delete_own" on public.lead_list_items
  for delete using (
    exists (
      select 1 from public.lead_lists l
      where l.id = lead_list_items.list_id and l.user_id = auth.uid()
    )
  );

-- activity_log ----------------------------------------------------------------
drop policy if exists "activity_log_select_own" on public.activity_log;
create policy "activity_log_select_own" on public.activity_log
  for select using (auth.uid() = user_id);

drop policy if exists "activity_log_insert_own" on public.activity_log;
create policy "activity_log_insert_own" on public.activity_log
  for insert with check (auth.uid() = user_id);
