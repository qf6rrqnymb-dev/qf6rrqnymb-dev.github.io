import { supabase } from '../lib/supabase';
import { getCurrentUserId } from './session';
import type { TransferEntryRow } from '../types/database';
import type { TransferDirection, TransferEntry } from '../types/domain';

function toDomain(row: TransferEntryRow): TransferEntry {
  return {
    id: row.id,
    name: row.name,
    amount: Number(row.amount),
    direction: row.direction,
    mergedIntoCash: row.merged_into_cash,
    entryDate: new Date(row.entry_date),
    note: row.note,
  };
}

export async function listTransfers(): Promise<TransferEntry[]> {
  const { data, error } = await supabase
    .from('transfer_entries')
    .select('*')
    .order('entry_date', { ascending: false });
  if (error) {
    throw new Error(`โหลดรายการโอนไม่สำเร็จ: ${error.message}`);
  }
  return (data ?? []).map(toDomain);
}

export interface TransferInput {
  name: string;
  amount: number;
  direction: TransferDirection;
  entryDate: Date;
  note: string;
}

export async function createTransfer(input: TransferInput): Promise<TransferEntry> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from('transfer_entries')
    .insert({
      user_id: userId,
      name: input.name,
      amount: input.amount,
      direction: input.direction,
      // PLAN.md §1.4 / TransferEntry.swift:10 — column exists but no UI/logic ever
      // reads it (grepped the whole iOS repo, confirmed). Keep writing the same
      // default the Swift init used so a future feature can turn it on later
      // without a backfill migration.
      merged_into_cash: true,
      entry_date: input.entryDate.toISOString(),
      note: input.note,
    })
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`เพิ่มรายการโอนไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}

export async function updateTransfer(id: string, input: TransferInput): Promise<TransferEntry> {
  const { data, error } = await supabase
    .from('transfer_entries')
    .update({
      name: input.name,
      amount: input.amount,
      direction: input.direction,
      entry_date: input.entryDate.toISOString(),
      note: input.note,
    })
    .eq('id', id)
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`แก้ไขรายการโอนไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}

export async function deleteTransfer(id: string): Promise<void> {
  const { error } = await supabase.from('transfer_entries').delete().eq('id', id);
  if (error) {
    throw new Error(`ลบรายการโอนไม่สำเร็จ: ${error.message}`);
  }
}
