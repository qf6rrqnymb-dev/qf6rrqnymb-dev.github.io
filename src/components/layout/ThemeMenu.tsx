import { useState } from 'react';
import { useThemeContext } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { queryClient } from '../../main';
import { Icon, type IconName } from '../ui/Icon';
import type { AppTheme } from '../../hooks/useTheme';

// SubTrackerApp.swift:4-31 — labels + icons for the 3 theme options.
const THEME_OPTIONS: { value: AppTheme; label: string; icon: IconName }[] = [
  { value: 'system', label: 'ตามเครื่อง', icon: 'theme-system' },
  { value: 'light', label: 'สว่าง', icon: 'theme-light' },
  { value: 'dark', label: 'มืด', icon: 'theme-dark' },
];

/**
 * Ports the toolbar theme Menu present on all 3 tabs (DashboardView.swift:121,
 * BudgetView.swift:160, TransfersView.swift:91), plus the logout button PLAN.md
 * §0.4/§2 requires (T2 acceptance) — the Swift app had no logout concept since
 * there was no backend account to sign out of.
 */
export function ThemeMenu() {
  const { theme, setTheme } = useThemeContext();
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const current = THEME_OPTIONS.find((o) => o.value === theme) ?? THEME_OPTIONS[0]!;

  async function handleLogout() {
    setOpen(false);
    try {
      await signOut();
      queryClient.clear(); // no stale data from this account should leak into the next login
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="เปลี่ยนธีม"
        className="text-accent"
      >
        <Icon name={current.icon} />
      </button>
      {open && (
        <>
          {/* Click-outside backdrop */}
          <button
            className="fixed inset-0 z-40 cursor-default"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-full z-50 mt-xs w-44 rounded-md border border-ink-hairline bg-paper py-3xs shadow-sheet">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  setTheme(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-sm px-md py-xs text-left text-sm ${
                  opt.value === theme ? 'text-accent' : 'text-ink-primary'
                }`}
              >
                <Icon name={opt.icon} size={16} />
                {opt.label}
              </button>
            ))}
            <div className="my-3xs border-t border-ink-hairline" />
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-sm px-md py-xs text-left text-sm text-danger"
            >
              <Icon name="logout" size={16} />
              ออกจากระบบ
            </button>
          </div>
        </>
      )}
    </div>
  );
}
