import { Icon, type IconName } from './Icon';

/** audit §7.7 — centered 52pt icon (accent@0.4) + headline + caption hint. */
interface EmptyStateProps {
  icon: IconName;
  title: string;
  hint: string;
}

export function EmptyState({ icon, title, hint }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-md px-2xl py-3xl text-center">
      <Icon name={icon} size={52} className="text-accent/40" />
      <p className="font-bold text-ink-secondary">{title}</p>
      <p className="text-sm text-ink-quaternary">{hint}</p>
    </div>
  );
}
