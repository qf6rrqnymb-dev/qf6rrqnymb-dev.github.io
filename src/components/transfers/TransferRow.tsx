import { formatCurrency } from '../../lib/currency';
import { formatRelativeDateTime } from '../../lib/dates';
import { TRANSFER_DIRECTION_ICON } from '../../types/domain';
import type { TransferEntry } from '../../types/domain';
import { Icon, type IconName } from '../ui/Icon';
import { RowActions } from '../ui/RowActions';

/**
 * TransfersView.swift's private TransferRow struct (lines ~133-177).
 * PLAN.md §1.4 — unlike budget entries, iOS gives transfers ONLY a delete
 * swipe action; tapping the row itself opens edit (no separate edit button) —
 * that asymmetry is deliberate, ported here via RowActions with no onEdit.
 */
interface TransferRowProps {
  entry: TransferEntry;
  onEdit: () => void;
  onDelete: () => void;
}

export function TransferRow({ entry, onEdit, onDelete }: TransferRowProps) {
  const isIncoming = entry.direction === 'incoming';
  const tintClass = isIncoming ? 'text-accent' : 'text-danger';

  return (
    <div className="flex items-center gap-md py-sm">
      <Icon name={TRANSFER_DIRECTION_ICON[entry.direction] as IconName} className={tintClass} size={22} />
      <button onClick={onEdit} className="min-w-0 flex-1 text-left">
        <p className="truncate text-ink-primary">{entry.name}</p>
        <p className="text-xs text-ink-quaternary">{formatRelativeDateTime(entry.entryDate)}</p>
      </button>
      <span className={`font-bold ${tintClass}`}>
        {isIncoming ? '+' : '-'}
        {formatCurrency(entry.amount)}
      </span>
      <RowActions onDelete={onDelete} />
    </div>
  );
}
