import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { queryClient } from '../../main';

// Minimal shell wired up in T2 just enough to prove login/logout works end to
// end. Replaced with the full AppHeader + TabBar + ThemeMenu layout in T5.
export function AppShell({ children }: { children: ReactNode }) {
  const { signOut } = useAuth();

  async function handleLogout() {
    try {
      await signOut();
      queryClient.clear(); // no stale data from this account leaks to the next login
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="flex h-full flex-col bg-paper">
      <header className="flex items-center justify-between px-2xl py-md">
        <span className="font-bold text-ink-primary">SubTracker</span>
        <button onClick={handleLogout} className="text-sm text-danger">
          ออกจากระบบ
        </button>
      </header>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
