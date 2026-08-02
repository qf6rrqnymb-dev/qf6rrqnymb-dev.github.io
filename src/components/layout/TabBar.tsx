import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from '../ui/Icon';

// SubTrackerApp.swift:49-59 — tab order, icons, and labels ("รับโอน" for transfers).
const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/subscriptions', label: 'Subscriptions', icon: 'list' },
  { to: '/budget', label: 'Budget', icon: 'chart-pie' },
  { to: '/transfers', label: 'รับโอน', icon: 'transfer-arrows' },
];

export function TabBar() {
  return (
    // shrink-0: without it this flex item can be squashed short when space is
    // tight. pb-[env(...)] lives here (not on AppShell) so bg-paper extends
    // all the way down under the home indicator, matching iOS's own tab bar
    // look (PLAN-v2-fixes.md D6).
    <nav className="flex shrink-0 border-t border-ink-hairline bg-paper pb-[env(safe-area-inset-bottom)]">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-3xs py-sm text-xs ${
              isActive ? 'text-accent' : 'text-ink-quaternary'
            }`
          }
        >
          <Icon name={tab.icon} size={22} />
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
