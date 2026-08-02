import { createContext, useContext, type ReactNode } from 'react';
import { useTheme, type AppTheme } from './useTheme';

interface ThemeContextValue {
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * One useTheme() instance shared app-wide via context, so ThemeMenu (rendered
 * inside each page's AppHeader — DashboardView.swift:121, BudgetView.swift:160,
 * TransfersView.swift:91 all have their own toolbar menu instance in iOS, but
 * they all read/write the same @AppStorage key) reads/writes the same state
 * everywhere instead of each page owning an independent copy.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const value = useTheme();
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return ctx;
}
