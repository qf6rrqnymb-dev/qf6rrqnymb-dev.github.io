/**
 * Minimal inline SVG icon set standing in for the SF Symbols the iOS app used
 * (PLAN.md §3.2 — "SVG แทน SF Symbol"). Deliberately simple geometric strokes,
 * not pixel-accurate SF Symbol replicas — v1 just needs a consistent, legible
 * icon per name. `currentColor` so icons inherit text color/theme automatically.
 */

export type IconName =
  | 'theme-system'
  | 'theme-light'
  | 'theme-dark'
  | 'plus'
  | 'pencil'
  | 'trash'
  | 'gear'
  | 'logout'
  | 'banknote'
  | 'creditcard'
  | 'fork-knife'
  | 'car'
  | 'bag'
  | 'game-controller'
  | 'heart'
  | 'ellipsis-circle'
  | 'arrow-down-circle'
  | 'arrow-up-circle'
  | 'list'
  | 'chart-pie'
  | 'transfer-arrows'
  | 'chevron-down'
  | 'chevron-up'
  | 'alert';

const PATHS: Record<IconName, string> = {
  'theme-system': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 1 0-18Z M12 3v18',
  'theme-light': 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5 5 3.5 3.5M20.5 20.5 19 19M19 5l1.5-1.5M3.5 20.5 5 19 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  'theme-dark': 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z',
  plus: 'M12 5v14M5 12h14',
  pencil: 'M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z M14 6l4 4',
  trash: 'M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M4 12h2m12 0h2M12 4v2m0 12v2M6.3 6.3l1.4 1.4m8.6 8.6 1.4 1.4M6.3 17.7l1.4-1.4m8.6-8.6 1.4-1.4',
  logout: 'M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9',
  banknote: 'M2 6h20v12H2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6 9v6M18 9v6',
  creditcard: 'M2 6h20v12H2zM2 10h20',
  'fork-knife': 'M7 2v8M5 2v5a2 2 0 0 0 4 0V2M7 10v12M17 2c-2 0-3 2-3 5s1 4 3 4v11',
  car: 'M4 16V9l2-4h12l2 4v7M4 16h16M6 16a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM18 16a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z',
  bag: 'M6 8h12l1 13H5L6 8ZM9 8V6a3 3 0 0 1 6 0v2',
  'game-controller': 'M6 9h12l2 8a2 2 0 0 1-3.5 1.7L15 17H9l-1.5 1.7A2 2 0 0 1 4 17l2-8Z M8 12h2M9 11v2M15 12h.01M17 14h.01',
  heart: 'M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9Z',
  'ellipsis-circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12h.01M12 12h.01M16 12h.01',
  'arrow-down-circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v7m0 0-3-3m3 3 3-3',
  'arrow-up-circle': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 13V9m0 0-3 3m3-3 3 3',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  'chart-pie': 'M11 3a9 9 0 1 0 9 9h-9V3Z M14 2.5A9 9 0 0 1 21.5 10H14V2.5Z',
  'transfer-arrows': 'M7 7h11l-3-3M17 17H6l3 3',
  'chevron-down': 'm6 9 6 6 6-6',
  'chevron-up': 'm18 15-6-6-6 6',
  alert: 'M12 3 2 21h20L12 3Z M12 10v5M12 18h.01',
};

interface IconProps {
  name: IconName;
  className?: string;
  size?: number;
}

export function Icon({ name, className, size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
