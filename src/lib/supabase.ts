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

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    // PLAN.md §0.5 — MUST be pkce, not the default implicit flow. Implicit flow
    // returns the session token in the URL *fragment* (#access_token=...), which
    // collides with HashRouter (which also uses # for routes). PKCE instead
    // returns a `?code=...` query param, which sits before the `#` and never
    // touches the router at all.
    flowType: 'pkce',
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true,
  },
});
