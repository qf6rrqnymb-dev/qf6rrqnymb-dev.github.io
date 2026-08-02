import type { ReactNode } from 'react';
import { TabBar } from './TabBar';

/** Outer frame: scrollable page content on top, persistent bottom TabBar
 *  (SubTrackerApp.swift's TabView) below. Each page renders its own AppHeader. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    // pt-[env(...)]: black-translucent status bar makes content extend under
    // it in PWA standalone; this pulls AppHeader content back below the
    // status bar/notch (PLAN-v2-fixes.md RC-1/T-B4).
    <div className="flex h-full flex-col bg-paper pt-[env(safe-area-inset-top)]">
      <main className="flex-1 overflow-y-auto">{children}</main>
      <TabBar />
    </div>
  );
}
