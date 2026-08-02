/**
 * Domain enums, ported from the Swift `enum ...: String, CaseIterable` types.
 * Modeled as string-literal union types + label/icon lookup records rather than
 * TS `enum` — same "closed set of cases with Thai labels" semantics as the Swift
 * originals, but plain data (easier to test, no extra runtime construct).
 */

// Models/Subscription.swift:33-43
export type Frequency = 'monthly' | 'yearly';
export const FREQUENCIES: readonly Frequency[] = ['monthly', 'yearly'];
export const FREQUENCY_LABEL: Record<Frequency, string> = {
  monthly: 'รายเดือน',
  yearly: 'รายปี',
};

// Models/BudgetEntry.swift:30-46
export type PaymentType = 'cash' | 'card';
export const PAYMENT_TYPES: readonly PaymentType[] = ['cash', 'card'];
export const PAYMENT_TYPE_LABEL: Record<PaymentType, string> = {
  cash: 'เงินสด',
  card: 'บัตร',
};
// SVG icon names (component in components/ui) standing in for the SF Symbols above.
export const PAYMENT_TYPE_ICON: Record<PaymentType, string> = {
  cash: 'banknote',
  card: 'creditcard',
};

// Models/BudgetEntry.swift:48-72
export type BudgetCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'health'
  | 'other';
export const BUDGET_CATEGORIES: readonly BudgetCategory[] = [
  'food',
  'transport',
  'shopping',
  'entertainment',
  'health',
  'other',
];
export const BUDGET_CATEGORY_LABEL: Record<BudgetCategory, string> = {
  food: 'อาหาร',
  transport: 'เดินทาง',
  shopping: 'ช้อปปิ้ง',
  entertainment: 'บันเทิง',
  health: 'สุขภาพ',
  other: 'อื่นๆ',
};
export const BUDGET_CATEGORY_ICON: Record<BudgetCategory, string> = {
  food: 'fork-knife',
  transport: 'car',
  shopping: 'bag',
  entertainment: 'game-controller',
  health: 'heart',
  other: 'ellipsis-circle',
};

// Models/TransferEntry.swift:30-46
export type TransferDirection = 'incoming' | 'outgoing';
export const TRANSFER_DIRECTIONS: readonly TransferDirection[] = ['incoming', 'outgoing'];
export const TRANSFER_DIRECTION_LABEL: Record<TransferDirection, string> = {
  incoming: 'รับเข้า',
  outgoing: 'ใช้จ่าย',
};
export const TRANSFER_DIRECTION_ICON: Record<TransferDirection, string> = {
  incoming: 'arrow-down-circle',
  outgoing: 'arrow-up-circle',
};

// --- Domain (camelCase) shapes used everywhere above the data layer ---
// (src/data/*.ts maps database.ts snake_case rows to these.)

export interface Subscription {
  id: string;
  name: string;
  price: number;
  frequency: Frequency;
  billingDay: number; // 1-31
  notifyDaysBefore: number; // 1-7
  createdAt: Date;
}

export interface BudgetSetting {
  id: string;
  cashMonthlyLimit: number;
  cardMonthlyLimit: number;
  resetDay: number; // 1-31
  warningThreshold: number; // 0.1 | 0.2 | 0.3
  monthlyIncome: number;
}

export interface BudgetEntry {
  id: string;
  name: string;
  amount: number;
  paymentType: PaymentType;
  category: BudgetCategory;
  entryDate: Date;
  note: string;
}

export interface TransferEntry {
  id: string;
  name: string;
  amount: number;
  direction: TransferDirection;
  mergedIntoCash: boolean;
  entryDate: Date;
  note: string;
}
