import { describe, expect, it } from 'vitest';
import {
  incomeProgressFraction,
  isOverIncomeThreshold,
  monthlyAmount,
  percentOfIncome,
  sortByMonthlyDesc,
  totalMonthly,
  totalYearly,
  yearlyAmount,
} from '../domain/subscription';

describe('monthlyAmount / yearlyAmount — Models/Subscription.swift:24-30', () => {
  it('monthly subscription: monthlyAmount = price, yearlyAmount = price * 12', () => {
    const sub = { price: 100, frequency: 'monthly' as const };
    expect(monthlyAmount(sub)).toBe(100);
    expect(yearlyAmount(sub)).toBe(1200);
  });

  it('yearly subscription: monthlyAmount = price / 12, yearlyAmount = price', () => {
    const sub = { price: 1200, frequency: 'yearly' as const };
    expect(monthlyAmount(sub)).toBe(100);
    expect(yearlyAmount(sub)).toBe(1200);
  });

  it('no rounding applied — plain float division', () => {
    const sub = { price: 100, frequency: 'yearly' as const };
    expect(monthlyAmount(sub)).toBeCloseTo(8.333333, 5);
  });
});

describe('sortByMonthlyDesc — DashboardView.swift:27-29', () => {
  it('sorts by monthlyAmount descending, not insertion order / createdAt', () => {
    const subs = [
      { price: 50, frequency: 'monthly' as const },
      { price: 1200, frequency: 'yearly' as const }, // monthlyAmount = 100
      { price: 10, frequency: 'monthly' as const },
    ];
    const sorted = sortByMonthlyDesc(subs);
    expect(sorted.map((s) => monthlyAmount(s))).toEqual([100, 50, 10]);
  });

  it('does not mutate the input array', () => {
    const subs = [
      { price: 10, frequency: 'monthly' as const },
      { price: 50, frequency: 'monthly' as const },
    ];
    const original = [...subs];
    sortByMonthlyDesc(subs);
    expect(subs).toEqual(original);
  });
});

describe('totalMonthly / totalYearly — SummarySheetView.swift:15-21', () => {
  it('sums monthlyAmount / yearlyAmount across all subscriptions', () => {
    const subs = [
      { price: 100, frequency: 'monthly' as const },
      { price: 1200, frequency: 'yearly' as const },
    ];
    expect(totalMonthly(subs)).toBe(200); // 100 + 100
    expect(totalYearly(subs)).toBe(2400); // 1200 + 1200
  });

  it('empty list totals to 0', () => {
    expect(totalMonthly([])).toBe(0);
    expect(totalYearly([])).toBe(0);
  });
});

describe('percentOfIncome — E10: null (not 0) when income <= 0', () => {
  it('income = 0 → null, meaning "do not render" per SummarySheetView.swift:23-26', () => {
    expect(percentOfIncome(1000, 0)).toBeNull();
  });
  it('negative income → null', () => {
    expect(percentOfIncome(1000, -500)).toBeNull();
  });
  it('income > 0 → percentage computed normally', () => {
    expect(percentOfIncome(3000, 10000)).toBeCloseTo(30, 5);
  });
});

describe('isOverIncomeThreshold — SummarySheetView.swift:28-30 (>= 30%)', () => {
  it('null percent (income <= 0) is treated as not-over (0)', () => {
    expect(isOverIncomeThreshold(null)).toBe(false);
  });
  it('exactly 30% counts as over (>=, not >)', () => {
    expect(isOverIncomeThreshold(30)).toBe(true);
  });
  it('29.9% does not count as over', () => {
    expect(isOverIncomeThreshold(29.9)).toBe(false);
  });
});

describe('incomeProgressFraction — E11: bar clamps at 100%, but the number itself does not', () => {
  it('clamps the progress-bar fraction at 1.0 when percent > 100', () => {
    expect(incomeProgressFraction(150)).toBe(1);
  });
  it('the raw percent value used elsewhere is NOT clamped', () => {
    // percentOfIncome itself has no clamp — 150 stays 150 for display.
    expect(percentOfIncome(1500, 1000)).toBe(150);
  });
  it('below 100%, the fraction is the percent / 100 unclamped', () => {
    expect(incomeProgressFraction(45)).toBeCloseTo(0.45, 5);
  });
});
