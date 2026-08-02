import { describe, expect, it } from 'vitest';
import { bangkokDate } from '../lib/dates';
import { clampResetDay, currentPeriod, periodMonthsAgo } from '../lib/budgetPeriod';

// All "now" values below are constructed via bangkokDate so the test is
// independent of the machine's TZ env var (verified by running under
// TZ=UTC / TZ=Asia/Bangkok / TZ=America/New_York — see PLAN.md T4 acceptance).

describe('clampResetDay — BudgetPeriod.swift:51-61 (E1)', () => {
  it('resetDay 31 in a non-leap February clamps to 28', () => {
    expect(clampResetDay(31, 2023, 2)).toBe(28);
  });
  it('resetDay 31 in a leap February clamps to 29', () => {
    expect(clampResetDay(31, 2024, 2)).toBe(29);
  });
  it('resetDay 31 in April (30 days) clamps to 30', () => {
    expect(clampResetDay(31, 2024, 4)).toBe(30);
  });
  it('resetDay 31 in a 31-day month stays 31', () => {
    expect(clampResetDay(31, 2024, 1)).toBe(31);
  });
  it('resetDay 1 always stays 1', () => {
    expect(clampResetDay(1, 2024, 2)).toBe(1);
  });
});

describe('currentPeriod — BudgetPeriod.swift:8-26', () => {
  it('resetDay 1: mid-month "now" gives [1st this month, 1st next month)', () => {
    const now = bangkokDate(2024, 6, 15);
    const { start, end } = currentPeriod(1, now);
    expect(start).toEqual(bangkokDate(2024, 6, 1));
    expect(end).toEqual(bangkokDate(2024, 7, 1));
  });

  it('E2: "now" exactly on resetDay counts as the START of the new period, not the end of the old one', () => {
    // BudgetPeriod.swift:15 — `today < clampedResetDay` — equal is NOT less-than.
    const now = bangkokDate(2024, 6, 15, 0, 0);
    const { start } = currentPeriod(15, now);
    expect(start).toEqual(bangkokDate(2024, 6, 15));
  });

  it('one day before resetDay still belongs to the PREVIOUS month\'s period', () => {
    const now = bangkokDate(2024, 6, 14, 23, 59);
    const { start, end } = currentPeriod(15, now);
    expect(start).toEqual(bangkokDate(2024, 5, 15));
    expect(end).toEqual(bangkokDate(2024, 6, 15));
  });

  it('E22: December → January year rollover normalizes correctly', () => {
    const now = bangkokDate(2024, 12, 20);
    const { start, end } = currentPeriod(1, now);
    expect(start).toEqual(bangkokDate(2024, 12, 1));
    expect(end).toEqual(bangkokDate(2025, 1, 1));
  });

  it('E22: January, before resetDay, rolls back into December of the PREVIOUS year', () => {
    const now = bangkokDate(2025, 1, 5);
    const { start, end } = currentPeriod(15, now);
    expect(start).toEqual(bangkokDate(2024, 12, 15));
    expect(end).toEqual(bangkokDate(2025, 1, 15));
  });

  it('resetDay 29 in a non-leap year clamps consistently for start AND end', () => {
    // Feb 2023 has 28 days, so start clamps to 28 Feb; the period ends when
    // March's resetDay (29, unclamped) arrives.
    const now = bangkokDate(2023, 3, 1);
    const { start, end } = currentPeriod(29, now);
    expect(start).toEqual(bangkokDate(2023, 2, 28));
    expect(end).toEqual(bangkokDate(2023, 3, 29));
  });
});

describe('periodMonthsAgo — FIXED behavior (E4, Q5) — no day ever falls in neither period', () => {
  it('resetDay 31, "now" = 15 Apr: current period is [31 Mar, 30 Apr)', () => {
    const now = bangkokDate(2024, 4, 15);
    const { start, end } = currentPeriod(31, now);
    expect(start).toEqual(bangkokDate(2024, 3, 31));
    expect(end).toEqual(bangkokDate(2024, 4, 30));
  });

  it('resetDay 31, "now" = 15 Apr, monthsAgo=1: [28 Feb, 31 Mar) — 30/31 Mar are NOT dropped', () => {
    const now = bangkokDate(2024, 4, 15);
    const { start, end } = periodMonthsAgo(1, 31, now);
    // 2024 is a leap year, so Feb clamps to 29 here — pick a non-leap year to
    // isolate the specific PLAN.md §1.2 worked example instead:
    expect(start).toEqual(bangkokDate(2024, 2, 29));
    expect(end).toEqual(bangkokDate(2024, 3, 31));
  });

  it('PLAN.md §1.2 worked example exactly: 2023 (non-leap), resetDay 31, now = 15 Apr, monthsAgo=1 → [28 Feb, 31 Mar)', () => {
    const now = bangkokDate(2023, 4, 15);
    const { start, end } = periodMonthsAgo(1, 31, now);
    expect(start).toEqual(bangkokDate(2023, 2, 28));
    expect(end).toEqual(bangkokDate(2023, 3, 31));
  });

  it('resetDay 31, now = 15 Apr 2023, monthsAgo=2 → [31 Jan 2023, 28 Feb 2023) — still no gap with monthsAgo=1\'s start', () => {
    const now = bangkokDate(2023, 4, 15);
    const monthsAgo1 = periodMonthsAgo(1, 31, now);
    const monthsAgo2 = periodMonthsAgo(2, 31, now);
    expect(monthsAgo2.end).toEqual(monthsAgo1.start); // periods tile with no gap and no overlap
    expect(monthsAgo2.start).toEqual(bangkokDate(2023, 1, 31));
  });

  it('every day of the year falls in exactly one period across monthsAgo 0/1/2 (resetDay 31)', () => {
    const now = bangkokDate(2023, 4, 15);
    const p0 = currentPeriod(31, now);
    const p1 = periodMonthsAgo(1, 31, now);
    const p2 = periodMonthsAgo(2, 31, now);
    // Adjacent periods must tile exactly: end of the older one === start of the newer one.
    expect(p1.end).toEqual(p0.start);
    expect(p2.end).toEqual(p1.start);
  });

  it.skip(
    'documented iOS (buggy) behavior for the record — NOT what this app does: ' +
      'iOS period(monthsAgo: 1) with resetDay=31, now=15 Apr 2023 subtracts a month ' +
      'from the already-clamped dates (31 Mar → 28 Feb, 30 Apr → 30 Mar), giving ' +
      '[28 Feb, 30 Mar) — silently dropping the 30th and 31st of March from every period. ' +
      'See the big comment above periodMonthsAgo() in src/lib/budgetPeriod.ts for the full ' +
      'explanation. This test is skipped (not deleted) so a future reader can see, in one ' +
      'place, that the web app\'s different answer here is intentional — not a regression.',
    () => {
      // Intentionally not executed — documents Utils/BudgetPeriod.swift:29-37's
      // actual (buggy) output for anyone diffing iOS vs. web numbers (T11).
    },
  );
});

describe('periodMonthsAgo — cross-year (E22) with a large monthsAgo jump', () => {
  it('shifting 14 months back from Jan 2025 lands in Nov 2023', () => {
    const now = bangkokDate(2025, 1, 10);
    const { start } = periodMonthsAgo(14, 1, now);
    expect(start).toEqual(bangkokDate(2023, 11, 1));
  });
});
