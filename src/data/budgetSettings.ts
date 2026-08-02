import { supabase } from '../lib/supabase';
import { getCurrentUserId } from './session';
import type { BudgetSettingRow } from '../types/database';
import type { BudgetSetting } from '../types/domain';

function toDomain(row: BudgetSettingRow): BudgetSetting {
  return {
    id: row.id,
    cashMonthlyLimit: Number(row.cash_monthly_limit),
    cardMonthlyLimit: Number(row.card_monthly_limit),
    resetDay: row.reset_day,
    warningThreshold: Number(row.warning_threshold),
    monthlyIncome: Number(row.monthly_income),
  };
}

// Defaults straight from Models/BudgetSetting.swift:10-13, + monthlyIncome 0
// (new column — PLAN.md §1.1, moved out of iOS's @AppStorage so it syncs across devices).
const DEFAULTS = {
  cash_monthly_limit: 8000,
  card_monthly_limit: 7000,
  reset_day: 1,
  warning_threshold: 0.2,
  monthly_income: 0,
};

/**
 * Ports `ensureSettingExists` (Views/BudgetView.swift:261-264), but as an atomic
 * upsert-on-conflict rather than iOS's "check if empty, then insert" — two
 * concurrent first-loads (e.g. two tabs) could both pass the empty check and
 * insert a duplicate row; `on conflict (user_id) do nothing` makes this race-free
 * since budget_settings.user_id is `unique` (schema.sql).
 */
export async function getOrCreateBudgetSettings(): Promise<BudgetSetting> {
  const userId = await getCurrentUserId();

  const { error: upsertError } = await supabase
    .from('budget_settings')
    .upsert({ user_id: userId, ...DEFAULTS }, { onConflict: 'user_id', ignoreDuplicates: true });
  if (upsertError) {
    throw new Error(`สร้างค่าตั้งต้นงบไม่สำเร็จ: ${upsertError.message}`);
  }

  const { data, error } = await supabase
    .from('budget_settings')
    .select('*')
    .eq('user_id', userId)
    .single();
  if (error || !data) {
    throw new Error(`โหลดค่าตั้งงบไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}

export interface BudgetSettingUpdateInput {
  cashMonthlyLimit?: number;
  cardMonthlyLimit?: number;
  resetDay?: number;
  warningThreshold?: number;
  monthlyIncome?: number;
}

export async function updateBudgetSettings(
  id: string,
  input: BudgetSettingUpdateInput,
): Promise<BudgetSetting> {
  // Built as a typed partial (not Record<string, number>) — postgrest-js's update()
  // rejects patches typed with a generic string index signature, only the exact
  // known-key partial shape it derived from Database['budget_settings']['Update'].
  const patch: Partial<{
    cash_monthly_limit: number;
    card_monthly_limit: number;
    reset_day: number;
    warning_threshold: number;
    monthly_income: number;
  }> = {};
  if (input.cashMonthlyLimit !== undefined) patch.cash_monthly_limit = input.cashMonthlyLimit;
  if (input.cardMonthlyLimit !== undefined) patch.card_monthly_limit = input.cardMonthlyLimit;
  if (input.resetDay !== undefined) patch.reset_day = input.resetDay;
  if (input.warningThreshold !== undefined) patch.warning_threshold = input.warningThreshold;
  if (input.monthlyIncome !== undefined) patch.monthly_income = input.monthlyIncome;

  const { data, error } = await supabase
    .from('budget_settings')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`บันทึกค่าตั้งงบไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}
