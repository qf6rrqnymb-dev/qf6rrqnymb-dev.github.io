import { formatCurrency } from '../../lib/currency';
import { formatRelativeDateTime } from '../../lib/dates';
import { BUDGET_CATEGORY_ICON, PAYMENT_TYPE_ICON } from '../../types/domain';
import type { BudgetEntry } from '../../types/domain';
import { Icon, type IconName } from '../ui/Icon';
import { RowActions } from '../ui/RowActions';

/** BudgetView.swift's private BudgetEntryRow struct (lines ~284-333). */
interface BudgetEntryRowProps {
  entry: BudgetEntry;
  onEdit: () => void;
  onDelete: () => void;
}

export function BudgetEntryRow({ entry, onEdit, onDelete }: BudgetEntryRowProps) {
  // types/domain.ts's icon maps are plain strings (that file must stay React-free);
  // the string values are written to match IconName exactly, so this cast is safe.
  const categoryIcon = BUDGET_CATEGORY_ICON[entry.category] as IconName;
  const paymentIcon = PAYMENT_TYPE_ICON[entry.paymentType] as IconName;

  return (
    <div className="flex items-center gap-md py-sm">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
        <Icon name={categoryIcon} size={18} />
      </div>
      <button onClick={onEdit} className="min-w-0 flex-1 text-left">
        <p className="truncate text-ink-primary">{entry.name}</p>
        <p className="text-xs text-ink-quaternary">{formatRelativeDateTime(entry.entryDate)}</p>
      </button>
      <div className="flex items-center gap-xs">
        <span className="font-bold text-danger">-{formatCurrency(entry.amount)}</span>
        <Icon name={paymentIcon} size={16} className="text-ink-quaternary" />
      </div>
      <RowActions onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}
