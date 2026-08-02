/**
 * Phase 2 (PLAN.md §0.6 / §1.6) — NOT wired to any transport yet (no service
 * worker push, no Edge Function cron). Pure functions only, so the exact
 * scheduling math from Services/NotificationManager.swift isn't lost before
 * phase 2 picks this up. Nothing in this file has a side effect.
 */

import { bangkokParts } from './dates';
import { formatCurrency } from './currency';

/**
 * NotificationManager.swift:94-98 `adjustedNotifyDay` — clamps at day 1 rather
 * than correctly rolling into the previous month. The Swift comment admits
 * this cross-month edge case (e.g. billingDay 2, notifyDaysBefore 5 "should"
 * be day 28 of the prior month) is left unhandled. E6 in PLAN.md keeps this as
 * a known limitation for phase 2, not something to silently fix here.
 */
export function subscriptionNotifyDay(billingDay: number, notifyDaysBefore: number): number {
  return Math.max(1, billingDay - notifyDaysBefore);
}

export interface SubscriptionReminderInput {
  name: string;
  price: number;
  billingDay: number;
  notifyDaysBefore: number;
  frequency: 'monthly' | 'yearly';
  createdAt: Date;
}

export interface SubscriptionReminder {
  title: string;
  body: string;
  hour: 9;
  minute: 0;
  /** Day of month to fire on every month (monthly) or every year (yearly). */
  day: number;
  /** Only set for yearly subscriptions. */
  month?: number;
}

/**
 * NotificationManager.swift:19-61 — title/body text and monthly vs. yearly
 * trigger shape, as pure data (no actual scheduling call).
 */
export function computeSubscriptionReminder(sub: SubscriptionReminderInput): SubscriptionReminder {
  const day = subscriptionNotifyDay(sub.billingDay, sub.notifyDaysBefore);
  const title = `ใกล้ตัดเงิน: ${sub.name}`;
  const body = `จะตัด ${formatCurrency(sub.price)} ในอีก ${sub.notifyDaysBefore} วัน (วันที่ ${sub.billingDay})`;

  if (sub.frequency === 'yearly') {
    // NotificationManager.swift:47-51 — billing month is guessed from createdAt,
    // not stored explicitly. Ported as-is (known approximation, not fixed here).
    const month = bangkokParts(sub.createdAt).month;
    return { title, body, hour: 9, minute: 0, day, month };
  }
  return { title, body, hour: 9, minute: 0, day };
}

/**
 * NotificationManager.swift:71-91 `scheduleWarningIfNeeded`.
 *
 * ⚠️ Deliberately different from the iOS app for the CASH pot: the Swift call
 * site (AddBudgetEntryView.swift:155) passes `setting.cashMonthlyLimit` (the
 * raw limit), which does NOT match what BudgetRingCard actually displays
 * (`effectiveCashLimit`, which folds in the transfer pool balance) — so the
 * iOS app's ring and its notification could disagree on whether cash is close
 * to running out. PLAN.md §1.6 / E19 decides the *intended* behavior is to
 * match the ring: callers of this function MUST pass `effectiveCashLimit` as
 * `limit` for the cash pot, and the raw `cardMonthlyLimit` for the card pot
 * (card has no pool to fold in).
 */
export function shouldFireBudgetWarning(remaining: number, limit: number, threshold: number): boolean {
  return limit > 0 && remaining / limit < threshold;
}

export interface BudgetWarningMessage {
  title: string;
  body: string;
}

export function computeBudgetWarningMessage(label: string, remaining: number, limit: number): BudgetWarningMessage {
  return {
    title: `Budget ${label} ใกล้หมดแล้ว`,
    body: `เหลืออยู่ ${formatCurrency(Math.max(0, remaining))} จาก ${formatCurrency(limit)}`,
  };
}
