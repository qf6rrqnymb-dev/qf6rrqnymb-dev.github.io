import { describe, expect, it } from 'vitest';
import { computePoolBalance } from '../domain/transfers';

describe('computePoolBalance — TransfersView.swift:16-24 / BudgetView.swift:49-53', () => {
  it('sums incoming minus outgoing', () => {
    const transfers = [
      { amount: 1000, direction: 'incoming' as const },
      { amount: 300, direction: 'incoming' as const },
      { amount: 200, direction: 'outgoing' as const },
    ];
    expect(computePoolBalance(transfers)).toBe(1100);
  });

  it('E9: can go negative when outgoing exceeds incoming', () => {
    const transfers = [
      { amount: 100, direction: 'incoming' as const },
      { amount: 500, direction: 'outgoing' as const },
    ];
    expect(computePoolBalance(transfers)).toBe(-400);
  });

  it('empty list balances to 0', () => {
    expect(computePoolBalance([])).toBe(0);
  });

  it('all-incoming, no outgoing at all (the only path the current UI can produce — Q11)', () => {
    const transfers = [
      { amount: 500, direction: 'incoming' as const },
      { amount: 250, direction: 'incoming' as const },
    ];
    expect(computePoolBalance(transfers)).toBe(750);
  });
});
