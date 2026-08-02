import type { ReactNode } from 'react';
import { TabBar } from './TabBar';

/** Outer frame: scrollable page content on top, persistent bottom TabBar
 *  (SubTrackerApp.swift's TabView) below. Each page renders its own AppHeader. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full flex-col bg-paper">
      <main className="flex-1 overflow-y-auto">{children}</main>
      <TabBar />
    </div>
  );
}
