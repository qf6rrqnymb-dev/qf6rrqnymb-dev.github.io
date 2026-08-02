/**
 * Ports Utils/CurrencyFormatter.swift. Fixed to th-TH locale (PLAN.md §1.5 / Q9)
 * regardless of the browser's locale, so amounts are legible/consistent for
 * every user of this Thai-only app.
 */

const nf = new Intl.NumberFormat('th-TH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** CurrencyFormatter.format(_:) — always 2 decimal places, with grouping separators. */
export function formatCurrency(value: number): string {
  return `฿${nf.format(value)}`;
}

/**
 * CurrencyFormatter.formatShort(_:) — not called anywhere in the current iOS
 * Views (grepped, confirmed unused), ported anyway per PLAN.md §1.5 since it's
 * cheap and may be useful later.
 */
export function formatCurrencyShort(value: number): string {
  if (value >= 1000) {
    return `฿${(value / 1000).toFixed(1)}k`;
  }
  return formatCurrency(value);
}

/**
 * Every add/edit form strips "," before parsing (E12) — e.g.
 * AddSubscriptionView.swift:131, AddBudgetEntryView.swift:113,
 * AddTransferView.swift:100, BudgetView.swift:411. Returns null (not NaN) for
 * anything unparseable so callers can do a clean `if (parsed === null)` check.
 */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (cleaned === '') return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}
