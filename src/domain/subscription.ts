import type { Subscription } from '../types/domain';

/** Models/Subscription.swift:24-30 — no rounding, plain float division/multiplication. */
export function monthlyAmount(sub: Pick<Subscription, 'price' | 'frequency'>): number {
  return sub.frequency === 'yearly' ? sub.price / 12 : sub.price;
}

export function yearlyAmount(sub: Pick<Subscription, 'price' | 'frequency'>): number {
  return sub.frequency === 'yearly' ? sub.price : sub.price * 12;
}

/** DashboardView.swift:27-29 — sorted by monthlyAmount desc, NOT createdAt.
 *  Must be recomputed client-side since monthlyAmount is a derived field. */
export function sortByMonthlyDesc<T extends Pick<Subscription, 'price' | 'frequency'>>(
  subs: readonly T[],
): T[] {
  return [...subs].sort((a, b) => monthlyAmount(b) - monthlyAmount(a));
}

export function totalMonthly(subs: readonly Pick<Subscription, 'price' | 'frequency'>[]): number {
  return subs.reduce((sum, s) => sum + monthlyAmount(s), 0);
}

export function totalYearly(subs: readonly Pick<Subscription, 'price' | 'frequency'>[]): number {
  return subs.reduce((sum, s) => sum + yearlyAmount(s), 0);
}

/**
 * SummarySheetView.swift:23-26 — `percentOfIncome` is nil when income <= 0, and
 * callers must NOT render the income block/progress bar at all in that case
 * (E10) — not "render it showing 0%". Returning `null` here (not 0) is what
 * lets the UI layer make that distinction with a single `if (pct !== null)`.
 */
export function percentOfIncome(totalMonthlyValue: number, income: number): number | null {
  if (income <= 0) return null;
  return (totalMonthlyValue / income) * 100;
}

/** SummarySheetView.swift:28-30 — >= 30% of income is "over threshold" (danger). */
export function isOverIncomeThreshold(pct: number | null): boolean {
  return (pct ?? 0) >= 30;
}

/**
 * SummarySheetView.swift:75 — the progress bar clamps to 100%, but the percent
 * NUMBER displayed next to it is allowed to exceed 100 (E11). Keep these two
 * concerns as separate functions so a component can't accidentally clamp both.
 */
export function incomeProgressFraction(pct: number): number {
  return Math.min(pct / 100, 1);
}
