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
    <nav className="flex border-t border-ink-hairline bg-paper">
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
