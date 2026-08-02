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
      {/* min-h-0 is mandatory here: every page already brings its own
          `h-full` + scroller, so this <main> never actually scrolled — but
          removing overflow-y-auto also removes the implicit min-height:auto
          override it gave for free. Without min-h-0 this flex item would
          refuse to shrink below its content again and RC-3 comes back. */}
      <main className="min-h-0 flex-1">{children}</main>
      <TabBar />
    </div>
  );
}
