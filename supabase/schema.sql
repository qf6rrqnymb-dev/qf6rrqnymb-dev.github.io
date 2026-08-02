-- SubTracker web — full schema (DDL + indexes + RLS).
-- Run this once, in full, in the Supabase SQL Editor on a fresh project.
-- Source of truth: PLAN.md §2 (/Users/shinememoonlight/dev/SubTracker/PLAN.md).

-- ============================================================================
-- Tables
-- ============================================================================

create table subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  name               text not null,
  price              numeric(12,2) not null check (price > 0),
  frequency          text not null check (frequency in ('monthly','yearly')),
  billing_day        smallint not null check (billing_day between 1 and 31),
  notify_days_before smallint not null default 3 check (notify_days_before between 1 and 7),
  created_at         timestamptz not null default now()
);

-- One row per user. `unique` on user_id is what makes the upsert-on-conflict in
-- src/data/budgetSettings.ts (getOrCreateBudgetSettings) atomic / race-free.
create table budget_settings (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null unique references auth.users(id) on delete cascade,
  cash_monthly_limit numeric(12,2) not null default 8000,
  card_monthly_limit numeric(12,2) not null default 7000,
  reset_day          smallint not null default 1 check (reset_day between 1 and 31),
  warning_threshold  numeric(3,2) not null default 0.2,
  -- Moved out of iOS's @AppStorage("monthlyIncome") so it syncs across devices (PLAN.md §1.1 Q3).
  monthly_income     numeric(12,2) not null default 0
);

create table budget_entries (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  name         text not null,
  amount       numeric(12,2) not null check (amount > 0),
  payment_type text not null check (payment_type in ('cash','card')),
  category     text not null check (category in ('food','transport','shopping','entertainment','health','other')),
  -- timestamptz, not date: the iOS DatePicker keeps hour+minute (AddBudgetEntryView.swift:59).
  entry_date   timestamptz not null default now(),
  note         text not null default ''
);

create table transfer_entries (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  name             text not null,
  amount           numeric(12,2) not null check (amount > 0),
  direction        text not null check (direction in ('incoming','outgoing')),
  -- Declared in TransferEntry.swift:10 but never read/written by any iOS view
  -- (grepped the whole repo — confirmed dead). Kept for schema parity / future
  -- use only; src/domain/transfers.ts intentionally does NOT read this column.
  merged_into_cash boolean not null default true,
  entry_date       timestamptz not null default now(),
  note             text not null default ''
);

-- ============================================================================
-- Indexes
-- ============================================================================

create index on budget_entries   (user_id, entry_date desc);
create index on transfer_entries (user_id, entry_date desc);
create index on subscriptions    (user_id);

-- ============================================================================
-- Row Level Security — every table gets FOUR separate policies, not `for all`.
-- UPDATE needs both `using` (which existing rows you may touch) and `with check`
-- (what the row must look like afterwards) — without `with check`, a user could
-- UPDATE a row they own and reassign it to another user_id.
-- ============================================================================

alter table subscriptions    enable row level security;
alter table budget_settings  enable row level security;
alter table budget_entries   enable row level security;
alter table transfer_entries enable row level security;

create policy "subscriptions_select" on subscriptions for select using (auth.uid() = user_id);
create policy "subscriptions_insert" on subscriptions for insert with check (auth.uid() = user_id);
create policy "subscriptions_update" on subscriptions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "subscriptions_delete" on subscriptions for delete using (auth.uid() = user_id);

create policy "budget_settings_select" on budget_settings for select using (auth.uid() = user_id);
create policy "budget_settings_insert" on budget_settings for insert with check (auth.uid() = user_id);
create policy "budget_settings_update" on budget_settings for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "budget_settings_delete" on budget_settings for delete using (auth.uid() = user_id);

create policy "budget_entries_select" on budget_entries for select using (auth.uid() = user_id);
create policy "budget_entries_insert" on budget_entries for insert with check (auth.uid() = user_id);
create policy "budget_entries_update" on budget_entries for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "budget_entries_delete" on budget_entries for delete using (auth.uid() = user_id);

create policy "transfer_entries_select" on transfer_entries for select using (auth.uid() = user_id);
create policy "transfer_entries_insert" on transfer_entries for insert with check (auth.uid() = user_id);
create policy "transfer_entries_update" on transfer_entries for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transfer_entries_delete" on transfer_entries for delete using (auth.uid() = user_id);
