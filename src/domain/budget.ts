import { formatShortDate } from '../lib/dates';
import { currentPeriod, periodMonthsAgo, type Period } from '../lib/budgetPeriod';
import { monthlyAmount } from './subscription';
import { computePoolBalance } from './transfers';
import type { BudgetEntry, PaymentType, Subscription, TransferEntry } from '../types/domain';

/** BudgetRingCard.swift:13-17 threshold colors. `base` is which non-alert color
 *  to fall back to (cash = accent/SlateGreen, card = ink/InkBrown per
 *  BudgetView.swift:216,225) — thresholds themselves are shared. */
export type RingColor = 'danger' | 'warning' | 'accent' | 'ink';

export function ringColorFor(percent: number, base: 'accent' | 'ink'): RingColor {
  if (percent >= 0.9) return 'danger';
  if (percent >= 0.7) return 'warning';
  return base;
}

export interface BudgetPot {
  spent: number;
  limit: number;
  remaining: number;
  /** Already clamped to [0, 1] — BudgetView.swift:60,73 `min(x, 1.0)`, guarded
   *  against divide-by-zero (E7). `remaining` is NOT clamped and can go negative (E8/E9). */
  percent: number;
}

export interface BudgetPotsInput {
  entries: readonly Pick<BudgetEntry, 'amount' | 'paymentType' | 'entryDate'>[];
  subscriptions: readonly Pick<Subscription, 'price' | 'frequency'>[];
  transfers: readonly Pick<TransferEntry, 'amount' | 'direction'>[];
  setting: { cashMonthlyLimit: number; cardMonthlyLimit: number; resetDay: number };
  /** 0 = this period, 1 = last, 2 = two periods ago (BudgetView.swift:107-111). */
  periodOffset: number;
  now?: Date;
}

export interface BudgetPots {
  period: Period;
  /** "รีเซ็ต {resetLabel}" — ALWAYS the current period's end, never the viewed
   *  periodOffset's end (E18). The Swift comment at BudgetView.swift:254-256
   *  admits this is "only meaningful for period 0" and ports that as-is. */
  resetLabel: string;
  /** Σ every subscription's monthlyAmount — NOT filtered by period or billingDay
   *  (E16); every subscription counts in full every month, on purpose. */
  subscriptionFixedCost: number;
  /** All-time incoming − outgoing (E17) — see domain/transfers.ts. */
  transferPoolBalance: number;
  cash: BudgetPot;
  card: BudgetPot;
}

/**
 * Ports BudgetView.swift:31-74 in full. Two independent pots:
 *  - cash: logged cash entries only, against limit+transferPoolBalance (effectiveCashLimit)
 *  - card: logged card entries + subscriptionFixedCost, against the raw card limit
 */
export function computeBudgetPots(input: BudgetPotsInput): BudgetPots {
  const now = input.now ?? new Date();
  const period = periodMonthsAgo(input.periodOffset, input.setting.resetDay, now);

  // BudgetView.swift:31-34 — half-open interval, end is exclusive (E3).
  const entriesInPeriod = input.entries.filter(
    (e) => e.entryDate >= period.start && e.entryDate < period.end,
  );

  const subscriptionFixedCost = input.subscriptions.reduce((sum, s) => sum + monthlyAmount(s), 0);
  const transferPoolBalance = computePoolBalance(input.transfers);

  const cashSpent = entriesInPeriod
    .filter((e) => e.paymentType === 'cash')
    .reduce((sum, e) => sum + e.amount, 0);
  const effectiveCashLimit = input.setting.cashMonthlyLimit + transferPoolBalance;
  const cashRemaining = effectiveCashLimit - cashSpent;
  // Guard divide-by-zero/negative limit (E7/E9) — percent is 0, not NaN/Infinity.
  const cashPercent = effectiveCashLimit > 0 ? Math.min(cashSpent / effectiveCashLimit, 1) : 0;

  const cardLoggedSpent = entriesInPeriod
    .filter((e) => e.paymentType === 'card')
    .reduce((sum, e) => sum + e.amount, 0);
  const cardSpent = cardLoggedSpent + subscriptionFixedCost;
  const cardLimit = input.setting.cardMonthlyLimit;
  const cardRemaining = cardLimit - cardSpent;
  const cardPercent = cardLimit > 0 ? Math.min(cardSpent / cardLimit, 1) : 0;

  return {
    period,
    // Always period-0's end (current(), not the shifted period) — E18.
    resetLabel: formatShortDate(currentPeriod(input.setting.resetDay, now).end),
    subscriptionFixedCost,
    transferPoolBalance,
    cash: {
      spent: cashSpent,
      limit: effectiveCashLimit,
      remaining: cashRemaining,
      percent: cashPercent,
    },
    card: {
      spent: cardSpent,
      limit: cardLimit,
      remaining: cardRemaining,
      percent: cardPercent,
    },
  };
}

export type EntryFilter = 'all' | PaymentType;

/**
 * กรองเฉพาะ "ลิสต์ที่แสดง" ในหน้า Budget เท่านั้น — ring/ยอดรวมยังคงคำนวณจาก
 * entries ทั้งชุดใน computeBudgetPots() ตาม business logic เดิม
 * (PLAN.md §1.3 / BudgetView.swift:31-74) — filter นี้เป็นเรื่อง presentation ล้วน
 * (PLAN-v2-fixes.md T-A2 / D1).
 */
export function filterEntriesByPayment<T extends { paymentType: PaymentType }>(
  entries: readonly T[],
  filter: EntryFilter,
): readonly T[] {
  return filter === 'all' ? entries : entries.filter((e) => e.paymentType === filter);
}
