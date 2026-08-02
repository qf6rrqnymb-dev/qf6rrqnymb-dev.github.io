import { describe, expect, it } from 'vitest';
import { formatCurrency, formatCurrencyShort, parseAmount } from '../lib/currency';

describe('formatCurrency — CurrencyFormatter.format(_:)', () => {
  it('always shows exactly 2 decimal places', () => {
    expect(formatCurrency(100)).toBe('฿100.00');
    expect(formatCurrency(99.9)).toBe('฿99.90');
  });

  it('uses th-TH grouping separators for large values', () => {
    expect(formatCurrency(12345.6)).toBe('฿12,345.60');
  });

  it('handles zero and negative values (matches Swift: ฿ prefix stays before the sign)', () => {
    expect(formatCurrency(0)).toBe('฿0.00');
    expect(formatCurrency(-50)).toBe('฿-50.00');
  });
});

describe('formatCurrencyShort — CurrencyFormatter.formatShort(_:)', () => {
  it('abbreviates values >= 1000 with "k"', () => {
    expect(formatCurrencyShort(1500)).toBe('฿1.5k');
  });
  it('falls back to formatCurrency below 1000', () => {
    expect(formatCurrencyShort(999)).toBe('฿999.00');
  });
});

describe('parseAmount — E12: strip "," before parsing everywhere', () => {
  it('parses a value with thousands separators', () => {
    expect(parseAmount('1,234.56')).toBe(1234.56);
  });
  it('parses a plain number string', () => {
    expect(parseAmount('42')).toBe(42);
  });
  it('returns null (not NaN) for unparseable input', () => {
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('   ')).toBeNull();
  });
});
