import { ringColorFor, type BudgetPot } from '../../domain/budget';
import { formatCurrency } from '../../lib/currency';
import { Icon, type IconName } from '../ui/Icon';
import { Ring } from '../ui/Ring';

const TEXT_CLASS = {
  danger: 'text-danger',
  warning: 'text-warning',
  accent: 'text-accent',
  ink: 'text-ink-primary',
} as const;

/** BudgetRingCard.swift — one pot (cash or card) as a ring + remaining/limit text. */
interface BudgetRingCardProps {
  title: string;
  icon: IconName;
  pot: BudgetPot;
  base: 'accent' | 'ink';
}

export function BudgetRingCard({ title, icon, pot, base }: BudgetRingCardProps) {
  const color = ringColorFor(pot.percent, base);
  return (
    <div className="flex flex-1 flex-col items-center gap-sm">
      <Ring percent={pot.percent} color={color} size={130} strokeWidth={12}>
        <div className="flex flex-col items-center gap-3xs">
          <Icon name={icon} className={TEXT_CLASS[color]} />
          <span className={`text-sm font-bold ${TEXT_CLASS[color]}`}>
            {Math.round(pot.percent * 100)}%
          </span>
        </div>
      </Ring>
      <p className="font-medium text-ink-primary">{title}</p>
      {/* remaining < 0 forces danger REGARDLESS of the ring color (E8) — percent clamps at 1.0 but this doesn't. */}
      <p className={`font-bold ${pot.remaining < 0 ? 'text-danger' : 'text-ink-primary'}`}>
        เหลือ {formatCurrency(pot.remaining)}
      </p>
      <p className="text-xs text-ink-secondary">
        {formatCurrency(pot.spent)} / {formatCurrency(pot.limit)}
      </p>
    </div>
  );
}
