import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthState {
  session: Session | null;
  loading: boolean;
}

/**
 * Tracks the current Supabase session. With `flowType: 'pkce'` +
 * `detectSessionInUrl: true` (src/lib/supabase.ts), the client already exchanges
 * `?code=...` for a session automatically on mount — we just need to read the
 * result via getSession() and stay in sync via onAuthStateChange.
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({ session: null, loading: true });

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          // Don't throw — an auth read failure should fall back to "logged out",
          // not crash the whole app.
          console.error('getSession failed:', error.message);
        }
        setState({ session: data.session ?? null, loading: false });
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        console.error('getSession threw:', err);
        setState({ session: null, loading: false });
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setState({ session, loading: false });
    });

    return () => {
      isMounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(`ออกจากระบบไม่สำเร็จ: ${error.message}`);
    }
  }

  return { session: state.session, loading: state.loading, signOut };
}
