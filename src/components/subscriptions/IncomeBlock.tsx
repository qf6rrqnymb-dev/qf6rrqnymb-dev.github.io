import { formatCurrency } from '../../lib/currency';
import { Icon } from '../ui/Icon';

/** DashboardView.swift's incomeBlock (private var, lines ~169-200). */
interface IncomeBlockProps {
  income: number;
  onEdit: () => void;
}

export function IncomeBlock({ income, onEdit }: IncomeBlockProps) {
  return (
    <div className="flex items-center justify-between px-2xl py-lg">
      <div>
        <p className="text-sm text-ink-tertiary">รายได้ต่อเดือน</p>
        {income > 0 ? (
          <p className="text-xl font-bold text-ink-primary">{formatCurrency(income)}</p>
        ) : (
          <p className="text-ink-quaternary">ยังไม่ได้ตั้งค่า</p>
        )}
      </div>
      <button
        onClick={onEdit}
        className="flex items-center gap-3xs rounded-full bg-accent/12 px-md py-xs text-sm font-bold text-accent"
      >
        <Icon name={income > 0 ? 'pencil' : 'plus'} size={14} />
        {income > 0 ? 'แก้ไข' : 'ตั้งค่า'}
      </button>
    </div>
  );
}
