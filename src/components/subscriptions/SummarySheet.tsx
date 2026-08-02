import {
  incomeProgressFraction,
  isOverIncomeThreshold,
  percentOfIncome,
  totalMonthly,
  totalYearly,
  yearlyAmount,
} from '../../domain/subscription';
import { formatCurrency } from '../../lib/currency';
import { FREQUENCY_LABEL } from '../../types/domain';
import type { Subscription } from '../../types/domain';
import { BottomSheet } from '../ui/BottomSheet';
import { ProgressBar } from '../ui/ProgressBar';

/** SummarySheetView.swift. `subscriptions` must already be sorted (caller's job — DashboardView.swift:94). */
interface SummarySheetProps {
  subscriptions: Subscription[];
  income: number;
  isExpanded: boolean;
  onToggle: () => void;
}

export function SummarySheet({ subscriptions, income, isExpanded, onToggle }: SummarySheetProps) {
  const monthly = totalMonthly(subscriptions);
  const yearly = totalYearly(subscriptions);
  const pct = percentOfIncome(monthly, income);
  const over = isOverIncomeThreshold(pct);

  return (
    <BottomSheet
      isExpanded={isExpanded}
      onToggle={onToggle}
      collapsed={
        <div className="px-2xl pb-md">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-sm text-ink-tertiary">รวม / เดือน</p>
              <p className={`text-xl font-bold ${over ? 'text-danger' : 'text-accent'}`}>
                {formatCurrency(monthly)}
              </p>
            </div>
            {/* E10 — pct is null when income <= 0: skip this whole block, do not show 0%. */}
            {pct !== null && (
              <div className="text-right">
                <p className="text-sm text-ink-tertiary">ของรายได้</p>
                <p className={`text-xl font-bold ${over ? 'text-danger' : 'text-accent'}`}>
                  {pct.toFixed(1)}%
                </p>
              </div>
            )}
          </div>
          {pct !== null && (
            <div className="mt-sm">
              <ProgressBar fraction={incomeProgressFraction(pct)} color={over ? 'danger' : 'accent'} />
            </div>
          )}
        </div>
      }
      expanded={
        <div className="px-2xl pb-2xl">
          <div className="border-t border-ink-hairline" />
          {subscriptions.map((sub) => (
            <div key={sub.id} className="flex items-center justify-between border-b border-ink-hairline py-sm">
              <div>
                <p className="font-medium text-ink-primary">{sub.name}</p>
                <p className="text-xs text-ink-tertiary">{FREQUENCY_LABEL[sub.frequency]}</p>
              </div>
              <p className="text-ink-secondary">{formatCurrency(yearlyAmount(sub))} / ปี</p>
            </div>
          ))}
          <div className="mt-md flex items-center justify-between">
            <p className="font-bold text-ink-primary">รวมทั้งหมด / ปี</p>
            <p className="text-xl font-bold text-accent">{formatCurrency(yearly)}</p>
          </div>
        </div>
      }
    />
  );
}
