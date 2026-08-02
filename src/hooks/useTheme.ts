import { useEffect, useState } from 'react';

export type AppTheme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'appTheme'; // same key iOS used for @AppStorage("appTheme")

function readStoredTheme(): AppTheme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {
    // localStorage can throw in locked-down browser contexts — fall back quietly.
  }
  return 'system';
}

/**
 * SubTrackerApp.swift:4-31 — system/light/dark, persisted, applied via
 * `.preferredColorScheme`. On the web we toggle a `.dark` class on <html>
 * (tailwind.config.js `darkMode: 'class'`) instead, and — unlike CSS
 * `prefers-color-scheme` media queries alone — actively listen for OS theme
 * changes while in "system" mode so the UI updates without a refresh.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<AppTheme>(readStoredTheme);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme() {
      const isDark = theme === 'dark' || (theme === 'system' && mql.matches);
      document.documentElement.classList.toggle('dark', isDark);
    }

    applyTheme();

    if (theme === 'system') {
      mql.addEventListener('change', applyTheme);
      return () => mql.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [theme]);

  function setTheme(next: AppTheme) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Non-fatal — theme just won't persist across reloads in this session.
    }
    setThemeState(next);
  }

  return { theme, setTheme };
}
