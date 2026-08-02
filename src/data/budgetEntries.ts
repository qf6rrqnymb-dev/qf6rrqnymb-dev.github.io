import { supabase } from '../lib/supabase';
import { getCurrentUserId } from './session';
import type { BudgetEntryRow } from '../types/database';
import type { BudgetCategory, BudgetEntry, PaymentType } from '../types/domain';

function toDomain(row: BudgetEntryRow): BudgetEntry {
  return {
    id: row.id,
    name: row.name,
    amount: Number(row.amount),
    paymentType: row.payment_type,
    category: row.category,
    entryDate: new Date(row.entry_date),
    note: row.note,
  };
}

export async function listBudgetEntries(): Promise<BudgetEntry[]> {
  const { data, error } = await supabase
    .from('budget_entries')
    .select('*')
    .order('entry_date', { ascending: false });
  if (error) {
    throw new Error(`โหลดรายการงบไม่สำเร็จ: ${error.message}`);
  }
  return (data ?? []).map(toDomain);
}

export interface BudgetEntryInput {
  name: string;
  amount: number;
  paymentType: PaymentType;
  category: BudgetCategory;
  entryDate: Date; // includes time — AddBudgetEntryView.swift:59 keeps hour+minute
  note: string;
}

export async function createBudgetEntry(input: BudgetEntryInput): Promise<BudgetEntry> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from('budget_entries')
    .insert({
      user_id: userId,
      name: input.name,
      amount: input.amount,
      payment_type: input.paymentType,
      category: input.category,
      entry_date: input.entryDate.toISOString(),
      note: input.note,
    })
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`เพิ่มรายการงบไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}

export async function updateBudgetEntry(
  id: string,
  input: BudgetEntryInput,
): Promise<BudgetEntry> {
  const { data, error } = await supabase
    .from('budget_entries')
    .update({
      name: input.name,
      amount: input.amount,
      payment_type: input.paymentType,
      category: input.category,
      entry_date: input.entryDate.toISOString(),
      note: input.note,
    })
    .eq('id', id)
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`แก้ไขรายการงบไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}

export async function deleteBudgetEntry(id: string): Promise<void> {
  const { error } = await supabase.from('budget_entries').delete().eq('id', id);
  if (error) {
    throw new Error(`ลบรายการงบไม่สำเร็จ: ${error.message}`);
  }
}
