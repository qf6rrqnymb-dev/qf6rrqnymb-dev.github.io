import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';
// NOTE: Database (types/database.ts) is authored in T3. Imported here (T2) so the
// client is fully typed from the start — data/*.ts (T3) relies on this.

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fail fast at import time rather than letting every data call blow up later
// with a confusing "Invalid URL" error — this is the one place we can give a
// developer a clear pointer to .env.local / GitHub Actions secrets.
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase config: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY ' +
      '(copy .env.example to .env.local for dev, or set repo secrets for CI).',
  );
}

// Single-user app with no login (see PLAN.md decision log) — the anon key alone
// talks to Postgres directly, RLS is disabled, and there is no auth session to
// manage, so no `auth` options are needed here.
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
