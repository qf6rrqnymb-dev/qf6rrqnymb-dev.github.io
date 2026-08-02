/**
 * Row types matching supabase/schema.sql exactly (snake_case, PLAN.md §2.1).
 * `numeric` columns come back from supabase-js as `string` over the wire — these
 * types describe the *raw* Postgres row, before src/data/*.ts converts numeric
 * strings to `number` and timestamptz strings to `Date` for the rest of the app.
 */
export interface Database {
  public: {
    Tables: {
      subscriptions: {
        Row: SubscriptionRow;
        Insert: Omit<SubscriptionRow, 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<SubscriptionRow, 'id' | 'user_id'>>;
      };
      budget_settings: {
        Row: BudgetSettingRow;
        Insert: Omit<BudgetSettingRow, 'id'> & { id?: string };
        Update: Partial<Omit<BudgetSettingRow, 'id' | 'user_id'>>;
      };
      budget_entries: {
        Row: BudgetEntryRow;
        Insert: Omit<BudgetEntryRow, 'id'> & { id?: string };
        Update: Partial<Omit<BudgetEntryRow, 'id' | 'user_id'>>;
      };
      transfer_entries: {
        Row: TransferEntryRow;
        Insert: Omit<TransferEntryRow, 'id'> & { id?: string };
        Update: Partial<Omit<TransferEntryRow, 'id' | 'user_id'>>;
      };
    };
  };
}

export interface SubscriptionRow {
  id: string;
  user_id: string;
  name: string;
  price: string; // numeric(12,2) — arrives as a string, see src/data/subscriptions.ts
  frequency: 'monthly' | 'yearly';
  billing_day: number;
  notify_days_before: number;
  created_at: string; // timestamptz
}

export interface BudgetSettingRow {
  id: string;
  user_id: string;
  cash_monthly_limit: string;
  card_monthly_limit: string;
  reset_day: number;
  warning_threshold: string;
  monthly_income: string;
}

export interface BudgetEntryRow {
  id: string;
  user_id: string;
  name: string;
  amount: string;
  payment_type: 'cash' | 'card';
  category: 'food' | 'transport' | 'shopping' | 'entertainment' | 'health' | 'other';
  entry_date: string; // timestamptz — includes time, not just date (UI keeps hh:mm)
  note: string;
}

export interface TransferEntryRow {
  id: string;
  user_id: string;
  name: string;
  amount: string;
  direction: 'incoming' | 'outgoing';
  merged_into_cash: boolean;
  entry_date: string;
  note: string;
}
