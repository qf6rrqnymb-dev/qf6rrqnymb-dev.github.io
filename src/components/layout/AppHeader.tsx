import type { ReactNode } from 'react';
import { ThemeMenu } from './ThemeMenu';

/** Ports the DashboardView.swift:118-144 toolbar layout: theme menu top-left,
 *  large title, optional action button top-right. */
interface AppHeaderProps {
  title: string;
  action?: ReactNode;
}

export function AppHeader({ title, action }: AppHeaderProps) {
  return (
    <header className="px-2xl pb-md pt-lg">
      <div className="mb-sm flex items-center justify-between">
        <ThemeMenu />
        {action}
      </div>
      <h1 className="text-2xl font-bold text-ink-primary">{title}</h1>
    </header>
  );
}
