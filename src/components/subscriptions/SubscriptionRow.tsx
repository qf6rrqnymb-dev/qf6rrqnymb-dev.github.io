import { monthlyAmount } from '../../domain/subscription';
import { formatCurrency } from '../../lib/currency';
import { FREQUENCY_LABEL } from '../../types/domain';
import type { Subscription } from '../../types/domain';
import { Badge } from '../ui/Badge';
import { RowActions } from '../ui/RowActions';

/** DashboardView.swift's SubscriptionRow (private struct at the bottom of the file). */
interface SubscriptionRowProps {
  sub: Subscription;
  onEdit: () => void;
  onDelete: () => void;
}

export function SubscriptionRow({ sub, onEdit, onDelete }: SubscriptionRowProps) {
  return (
    <div className="flex items-center gap-md py-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-ink-primary">{sub.name}</p>
        <div className="mt-3xs flex items-center gap-sm text-xs text-ink-secondary">
          <Badge>{FREQUENCY_LABEL[sub.frequency]}</Badge>
          <span>ตัดวันที่ {sub.billingDay}</span>
        </div>
      </div>
      <div className="text-right">
        <p className="font-bold text-accent">{formatCurrency(monthlyAmount(sub))}</p>
        <p className="text-xs text-ink-quaternary">/เดือน</p>
      </div>
      <RowActions onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}
