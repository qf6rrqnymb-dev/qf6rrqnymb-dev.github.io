-- SubTracker web — full schema (DDL + indexes).
-- Run this once, in full, in the Supabase SQL Editor.
-- Source of truth: PLAN.md (/Users/shinememoonlight/dev/SubTracker/PLAN.md) + its
-- decision log addendum (single-user, no login — auth/RLS removed after initial
-- ship; see git history for the earlier auth-based version of this file).
--
-- Single-user app, no login: anyone who has this URL can read/write everything
-- via the public anon key. That's a deliberate, informed tradeoff (not an
-- oversight) made to avoid running any auth/email infrastructure at all.
--
-- Safe to re-run: drops and recreates all 4 tables from scratch.

drop table if exists budget_entries cascade;
drop table if exists transfer_entries cascade;
drop table if exists budget_settings cascade;
drop table if exists subscriptions cascade;

-- ============================================================================
-- Tables
-- ============================================================================

create table subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  price              numeric(12,2) not null check (price > 0),
  frequency          text not null check (frequency in ('monthly','yearly')),
  billing_day        smallint not null check (billing_day between 1 and 31),
  notify_days_before smallint not null default 3 check (notify_days_before between 1 and 7),
  created_at         timestamptz not null default now()
);

-- Exactly one row, always at a fixed id (see SETTINGS_ROW_ID in
-- src/data/budgetSettings.ts) — single-user app, so there's only ever one
-- settings row and no user_id to key it by.
create table budget_settings (
  id                 uuid primary key default gen_random_uuid(),
  cash_monthly_limit numeric(12,2) not null default 8000,
  card_monthly_limit numeric(12,2) not null default 7000,
  reset_day          smallint not null default 1 check (reset_day between 1 and 31),
  warning_threshold  numeric(3,2) not null default 0.2,
  -- Moved out of iOS's @AppStorage("monthlyIncome") so it syncs across devices (PLAN.md §1.1 Q3).
  monthly_income     numeric(12,2) not null default 0
);

create table budget_entries (
  id           uuid primary key default gen_random_uuid(),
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

create index on budget_entries   (entry_date desc);
create index on transfer_entries (entry_date desc);

-- ============================================================================
-- Row Level Security — intentionally NOT enabled. Single-user app with no
-- login; the anon key (public, embedded in the JS bundle) is the only access
-- path there is. Do not re-add `user_id`/RLS here without also bringing back
-- an auth layer in src/lib/supabase.ts + src/App.tsx.
-- ============================================================================
