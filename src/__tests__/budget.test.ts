import { describe, expect, it } from 'vitest';
import { bangkokDate } from '../lib/dates';
import { computeBudgetPots, filterEntriesByPayment, ringColorFor } from '../domain/budget';

describe('ringColorFor — BudgetRingCard.swift:13-17', () => {
  it('>= 0.90 is always danger, regardless of base color', () => {
    expect(ringColorFor(0.9, 'accent')).toBe('danger');
    expect(ringColorFor(0.95, 'ink')).toBe('danger');
  });
  it('0.70-0.89 is warning', () => {
    expect(ringColorFor(0.7, 'accent')).toBe('warning');
    expect(ringColorFor(0.89, 'ink')).toBe('warning');
  });
  it('below 0.70 falls back to the base color', () => {
    expect(ringColorFor(0.69, 'accent')).toBe('accent');
    expect(ringColorFor(0, 'ink')).toBe('ink');
  });
});

const NOW = bangkokDate(2024, 6, 15); // resetDay 1 → current period = [1 Jun, 1 Jul)

describe('computeBudgetPots — BudgetView.swift:31-74', () => {
  it('E7: limit = 0 gives percent 0, not NaN/Infinity', () => {
    const result = computeBudgetPots({
      entries: [],
      subscriptions: [],
      transfers: [],
      setting: { cashMonthlyLimit: 0, cardMonthlyLimit: 0, resetDay: 1 },
      periodOffset: 0,
      now: NOW,
    });
    expect(result.cash.percent).toBe(0);
    expect(result.card.percent).toBe(0);
    expect(Number.isNaN(result.cash.percent)).toBe(false);
  });

  it('E8: spending over the limit clamps percent at 1.0 but remaining goes negative', () => {
    const result = computeBudgetPots({
      entries: [
        { amount: 9000, paymentType: 'cash', entryDate: bangkokDate(2024, 6, 10) },
      ],
      subscriptions: [],
      transfers: [],
      setting: { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 },
      periodOffset: 0,
      now: NOW,
    });
    expect(result.cash.percent).toBe(1);
    expect(result.cash.remaining).toBe(8000 - 9000);
    expect(result.cash.remaining).toBeLessThan(0);
  });

  it('E9: negative transfer pool reduces effectiveCashLimit and can push percent to 0 via the guard', () => {
    const result = computeBudgetPots({
      entries: [],
      subscriptions: [],
      transfers: [{ amount: 500, direction: 'outgoing' }], // pool = -500
      setting: { cashMonthlyLimit: 400, cardMonthlyLimit: 7000, resetDay: 1 },
      periodOffset: 0,
      now: NOW,
    });
    // effectiveCashLimit = 400 + (-500) = -100 <= 0 → guarded to percent 0
    expect(result.cash.limit).toBe(-100);
    expect(result.cash.percent).toBe(0);
    expect(result.transferPoolBalance).toBe(-500);
  });

  it('subscriptions fold into the card pot as a fixed cost, unfiltered by billingDay (E16)', () => {
    const result = computeBudgetPots({
      entries: [],
      subscriptions: [
        { price: 300, frequency: 'monthly' },
        { price: 1200, frequency: 'yearly' }, // monthlyAmount = 100
      ],
      transfers: [],
      setting: { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 },
      periodOffset: 0,
      now: NOW,
    });
    expect(result.subscriptionFixedCost).toBe(400);
    expect(result.card.spent).toBe(400); // no logged card entries, just the fixed cost
  });

  it('E16: subscriptionFixedCost is identical across periodOffset 0/1/2 (not period-filtered)', () => {
    const subscriptions = [{ price: 300, frequency: 'monthly' as const }];
    const setting = { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 };
    const r0 = computeBudgetPots({ entries: [], subscriptions, transfers: [], setting, periodOffset: 0, now: NOW });
    const r1 = computeBudgetPots({ entries: [], subscriptions, transfers: [], setting, periodOffset: 1, now: NOW });
    const r2 = computeBudgetPots({ entries: [], subscriptions, transfers: [], setting, periodOffset: 2, now: NOW });
    expect(r0.subscriptionFixedCost).toBe(300);
    expect(r1.subscriptionFixedCost).toBe(300);
    expect(r2.subscriptionFixedCost).toBe(300);
  });

  it('E17: transferPoolBalance is identical across periodOffset (all-time, not period-filtered)', () => {
    const transfers = [{ amount: 1000, direction: 'incoming' as const }];
    const setting = { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 };
    const r0 = computeBudgetPots({ entries: [], subscriptions: [], transfers, setting, periodOffset: 0, now: NOW });
    const r2 = computeBudgetPots({ entries: [], subscriptions: [], transfers, setting, periodOffset: 2, now: NOW });
    expect(r0.transferPoolBalance).toBe(1000);
    expect(r2.transferPoolBalance).toBe(1000);
  });

  it('E18: resetLabel always reflects the CURRENT period end, even when viewing a past period', () => {
    const setting = { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 };
    const r0 = computeBudgetPots({ entries: [], subscriptions: [], transfers: [], setting, periodOffset: 0, now: NOW });
    const r2 = computeBudgetPots({ entries: [], subscriptions: [], transfers: [], setting, periodOffset: 2, now: NOW });
    // current() end for resetDay=1, now=15 Jun 2024 is 1 Jul 2024 → "1 ก.ค."
    expect(r0.resetLabel).toBe(r2.resetLabel);
  });

  it('E3: entries filter is half-open — an entry exactly at period end belongs to the NEXT period', () => {
    const setting = { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 };
    const result = computeBudgetPots({
      entries: [
        { amount: 100, paymentType: 'cash', entryDate: bangkokDate(2024, 6, 1) }, // == period start → IN
        { amount: 200, paymentType: 'cash', entryDate: bangkokDate(2024, 7, 1) }, // == period end → OUT
      ],
      subscriptions: [],
      transfers: [],
      setting,
      periodOffset: 0,
      now: NOW,
    });
    expect(result.cash.spent).toBe(100);
  });

  it('changing periodOffset changes which entries are counted', () => {
    const setting = { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 };
    const entries = [
      { amount: 100, paymentType: 'cash' as const, entryDate: bangkokDate(2024, 6, 10) }, // this period
      { amount: 500, paymentType: 'cash' as const, entryDate: bangkokDate(2024, 5, 10) }, // last period
    ];
    const r0 = computeBudgetPots({ entries, subscriptions: [], transfers: [], setting, periodOffset: 0, now: NOW });
    const r1 = computeBudgetPots({ entries, subscriptions: [], transfers: [], setting, periodOffset: 1, now: NOW });
    expect(r0.cash.spent).toBe(100);
    expect(r1.cash.spent).toBe(500);
  });

  it('no subscriptions at all: card pot is just logged card entries', () => {
    const result = computeBudgetPots({
      entries: [{ amount: 250, paymentType: 'card', entryDate: bangkokDate(2024, 6, 5) }],
      subscriptions: [],
      transfers: [],
      setting: { cashMonthlyLimit: 8000, cardMonthlyLimit: 7000, resetDay: 1 },
      periodOffset: 0,
      now: NOW,
    });
    expect(result.subscriptionFixedCost).toBe(0);
    expect(result.card.spent).toBe(250);
  });
});

describe('filterEntriesByPayment — PLAN-v2-fixes.md T-A2/A6 (presentation-only filter)', () => {
  const entries = [
    { paymentType: 'cash' as const, name: 'กาแฟ' },
    { paymentType: 'card' as const, name: 'เน็ตฟลิกซ์' },
    { paymentType: 'cash' as const, name: 'ข้าวเที่ยง' },
  ];

  it("'all' returns every entry, unfiltered", () => {
    expect(filterEntriesByPayment(entries, 'all')).toEqual(entries);
  });

  it("'cash' keeps only cash entries", () => {
    const result = filterEntriesByPayment(entries, 'cash');
    expect(result).toHaveLength(2);
    expect(result.every((e) => e.paymentType === 'cash')).toBe(true);
  });

  it("'card' keeps only card entries", () => {
    const result = filterEntriesByPayment(entries, 'card');
    expect(result).toHaveLength(1);
    expect(result[0]?.name).toBe('เน็ตฟลิกซ์');
  });

  it('an empty input array returns an empty array regardless of filter', () => {
    expect(filterEntriesByPayment([], 'all')).toEqual([]);
    expect(filterEntriesByPayment([], 'cash')).toEqual([]);
  });
});
