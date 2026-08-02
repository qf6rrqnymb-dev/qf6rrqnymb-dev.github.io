/**
 * Row types matching supabase/schema.sql exactly (snake_case, PLAN.md §2.1).
 *
 * `numeric` columns come back from supabase-js as `string` over the wire (Postgres
 * `numeric` has arbitrary precision, so the driver never silently narrows it to a
 * JS `number`) — Row types reflect that. Insert/Update types instead accept
 * `number` for those same columns, because src/data/*.ts always sends plain JS
 * numbers when writing (PostgREST/Postgres casts number → numeric on the way in
 * without complaint). This asymmetry is intentional, not a typo — seeing `string`
 * on Row and `number` on Insert for the same column is expected.
 * timestamptz columns are always sent/read as ISO strings at this layer; src/data/*.ts
 * converts to/from `Date` for everything above it.
 *
 * NOTE: the Row/Insert/Update shapes below are declared with `type`, not
 * `interface`. That's not a style nit — with this supabase-js version, plugging
 * `interface`-declared shapes into the `Database` generic makes every `.from(...)`
 * call's Insert/Update type collapse to `never` (verified in isolation; `type`
 * aliases resolve correctly). `Database` itself can stay an `interface`.
 */
export type SubscriptionRow = {
  id: string;
  user_id: string;
  name: string;
  price: string; // numeric(12,2) — arrives as a string, see src/data/subscriptions.ts
  frequency: 'monthly' | 'yearly';
  billing_day: number;
  notify_days_before: number;
  created_at: string; // timestamptz
};

export type SubscriptionInsert = {
  id?: string;
  user_id: string;
  name: string;
  price: number;
  frequency: 'monthly' | 'yearly';
  billing_day: number;
  notify_days_before: number;
  created_at?: string;
};

export type BudgetSettingRow = {
  id: string;
  user_id: string;
  cash_monthly_limit: string;
  card_monthly_limit: string;
  reset_day: number;
  warning_threshold: string;
  monthly_income: string;
};

export type BudgetSettingInsert = {
  id?: string;
  user_id: string;
  cash_monthly_limit: number;
  card_monthly_limit: number;
  reset_day: number;
  warning_threshold: number;
  monthly_income: number;
};

export type BudgetEntryRow = {
  id: string;
  user_id: string;
  name: string;
  amount: string;
  payment_type: 'cash' | 'card';
  category: 'food' | 'transport' | 'shopping' | 'entertainment' | 'health' | 'other';
  entry_date: string; // timestamptz — includes time, not just date (UI keeps hh:mm)
  note: string;
};

export type BudgetEntryInsert = {
  id?: string;
  user_id: string;
  name: string;
  amount: number;
  payment_type: 'cash' | 'card';
  category: 'food' | 'transport' | 'shopping' | 'entertainment' | 'health' | 'other';
  entry_date: string;
  note: string;
};

export type TransferEntryRow = {
  id: string;
  user_id: string;
  name: string;
  amount: string;
  direction: 'incoming' | 'outgoing';
  merged_into_cash: boolean;
  entry_date: string;
  note: string;
};

export type TransferEntryInsert = {
  id?: string;
  user_id: string;
  name: string;
  amount: number;
  direction: 'incoming' | 'outgoing';
  merged_into_cash: boolean;
  entry_date: string;
  note: string;
};

export interface Database {
  // Required by this supabase-js version's SupabaseClient generic defaults —
  // matches the shape `supabase gen types` emits even though we hand-wrote this file.
  __InternalSupabase: {
    PostgrestVersion: '12';
  };
  public: {
    Tables: {
      subscriptions: {
        Row: SubscriptionRow;
        Insert: SubscriptionInsert;
        Update: Partial<SubscriptionInsert>;
        Relationships: [];
      };
      budget_settings: {
        Row: BudgetSettingRow;
        Insert: BudgetSettingInsert;
        Update: Partial<BudgetSettingInsert>;
        Relationships: [];
      };
      budget_entries: {
        Row: BudgetEntryRow;
        Insert: BudgetEntryInsert;
        Update: Partial<BudgetEntryInsert>;
        Relationships: [];
      };
      transfer_entries: {
        Row: TransferEntryRow;
        Insert: TransferEntryInsert;
        Update: Partial<TransferEntryInsert>;
        Relationships: [];
      };
    };
    // No views or Postgres functions used in v1 — required by supabase-js's
    // GenericSchema constraint even when empty.
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
