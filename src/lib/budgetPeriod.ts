import { bangkokDate, bangkokParts } from './dates';

/**
 * Computes the monthly budget period [start, end) that resets on `resetDay`.
 * Ports `Utils/BudgetPeriod.swift` — see periodMonthsAgo() below for the one
 * deliberate behavior change (a bug fix) versus the Swift original.
 */

export interface Period {
  start: Date;
  end: Date;
}

/** Last day-of-month for a Gregorian year/month (month is 1-12). No timezone
 *  involved — this is pure calendar arithmetic, correct in any locale. */
function daysInMonth(year: number, month: number): number {
  // Date.UTC(year, month, 0) = "day 0" of `month` (0-based index === next month),
  // i.e. the last day of the actual `month` (1-based) we were asked about.
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Normalizes an arbitrary (possibly out-of-range) month back into 1-12,
 *  carrying the overflow/underflow into the year. Handles multi-year jumps
 *  (e.g. month = -14) so periodMonthsAgo can shift back many months at once. */
function normalizeYearMonth(year: number, month: number): { year: number; month: number } {
  const zeroBased = month - 1;
  const y = year + Math.floor(zeroBased / 12);
  const m = ((zeroBased % 12) + 12) % 12; // JS % can return negative; fold back to [0,12)
  return { year: y, month: m + 1 };
}

/**
 * `BudgetPeriod.swift:51-61` clampedResetDay — e.g. resetDay 31 in February
 * (non-leap) clamps to 28; leap year → 29; April → 30 (E1).
 */
export function clampResetDay(resetDay: number, year: number, month: number): number {
  return Math.max(1, Math.min(resetDay, daysInMonth(year, month)));
}

/**
 * The period containing `now`, shifted `monthsAgo` whole months into the past
 * (monthsAgo = 0 is "the current period" — see currentPeriod() below).
 *
 * ⚠️ This is where web deliberately diverges from `BudgetPeriod.swift:29-37`.
 *
 * The Swift `period(monthsAgo:)` computes `current()` first (which clamps
 * resetDay against *this* month's length), and then subtracts `monthsAgo`
 * *months from that already-clamped date* via Calendar's `date(byAdding:)`:
 *
 *   cur   = current(resetDay)                      // e.g. resetDay 31 → clamped to a real date
 *   start = calendar.date(byAdding: .month, value: -monthsAgo, to: cur.start)
 *
 * Concretely, with resetDay = 31 and "today" = 15 Apr:
 *   current()            → [31 Mar, 30 Apr)                     ✅ correct
 *   period(monthsAgo: 1)  → start = 31 Mar − 1 month = 28 Feb
 *                           end   = 30 Apr − 1 month = 30 Mar
 *                         → [28 Feb, 30 Mar)                     ❌ drops 30–31 Mar entirely
 *
 * The bug: subtracting a month from a *day-clamped* date re-clamps against the
 * wrong month's length (Mar's 31 becomes Feb's 28, not "resetDay clamped for
 * Feb" which is coincidentally also 28 here, but the *reasoning* is wrong and
 * breaks differently for other resetDay/month combinations).
 *
 * The fix (PLAN.md §1.2, Q5 in the decision log): compute which *anchor month*
 * the shifted period belongs to FIRST (as a month, not a date), and only THEN
 * clamp resetDay against that specific month's length. Concretely:
 *   periodMonthsAgo(1, resetDay: 31, today: 15 Apr)
 *     anchor month (before shift) = April (today >= resetDay-clamped-for-April)
 *     anchor month (after -1)     = March
 *     start = clampResetDay(31, March) = 31 → 31 Mar
 *     end   = clampResetDay(31, April) = 30 → 30 Apr
 *   → [31 Mar, 30 Apr) for monthsAgo=0, and shifting again for monthsAgo=1 gives
 *     anchor month = February → [28 Feb, 31 Mar) — no day ever falls in neither
 *     period. See budgetPeriod.test.ts for the "iOS gave X, we give Y" pairs.
 */
export function periodMonthsAgo(monthsAgo: number, resetDay: number, now: Date = new Date()): Period {
  const today = bangkokParts(now);

  // Step 1 — find the anchor month of the CURRENT period (E2: if today is
  // exactly the reset day, the new period has already started this month).
  let anchor = { year: today.year, month: today.month };
  if (today.day < clampResetDay(resetDay, anchor.year, anchor.month)) {
    anchor = normalizeYearMonth(anchor.year, anchor.month - 1);
  }

  // Step 2 — shift at the MONTH level (not the date level — this is the fix).
  anchor = normalizeYearMonth(anchor.year, anchor.month - monthsAgo);

  // Step 3 — only now clamp resetDay, against the correct anchor month and the
  // month right after it.
  const start = bangkokDate(anchor.year, anchor.month, clampResetDay(resetDay, anchor.year, anchor.month));
  const next = normalizeYearMonth(anchor.year, anchor.month + 1);
  const end = bangkokDate(next.year, next.month, clampResetDay(resetDay, next.year, next.month));

  return { start, end };
}

/** The current period containing `now` (BudgetPeriod.swift:8-26). Just
 *  periodMonthsAgo(0, ...) — current() and period(monthsAgo:) share one anchor
 *  computation on the web, unlike the two separate Swift functions. */
export function currentPeriod(resetDay: number, now: Date = new Date()): Period {
  return periodMonthsAgo(0, resetDay, now);
}
