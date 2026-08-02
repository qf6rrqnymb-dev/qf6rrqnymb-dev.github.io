import type { TransferEntry } from '../types/domain';

/**
 * TransfersView.swift:16-24 and BudgetView.swift:49-53 have the exact same
 * formula duplicated in two places in the iOS app — PLAN.md §1.4 requires this
 * be a single function here, used by both the Transfers page and the Budget
 * page's effectiveCashLimit, so they can never drift apart.
 *
 * ⚠️ NOT filtered by period — this is an all-time running balance (E17), unlike
 * budget_entries which are filtered into the selected period.
 *
 * `merged_into_cash` (TransferEntry.swift:10) is intentionally NOT read here —
 * grepped the whole iOS repo and confirmed no view ever reads or writes it
 * meaningfully; BudgetView folds ALL incoming transfers into the cash pool
 * unconditionally. Keeping that behavior exactly (PLAN.md §1.4 Q2/E20).
 */
export function computePoolBalance(transfers: readonly Pick<TransferEntry, 'amount' | 'direction'>[]): number {
  let incoming = 0;
  let outgoing = 0;
  for (const t of transfers) {
    if (t.direction === 'incoming') incoming += t.amount;
    else outgoing += t.amount;
  }
  return incoming - outgoing;
}
