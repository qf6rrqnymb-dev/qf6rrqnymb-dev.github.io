import { supabase } from '../lib/supabase';
import { getCurrentUserId } from './session';
import type { SubscriptionRow } from '../types/database';
import type { Frequency, Subscription } from '../types/domain';

// numeric(12,2) and timestamptz columns arrive from supabase-js as strings —
// this is the one place that happens; every type above this layer is `number`/`Date`.
function toDomain(row: SubscriptionRow): Subscription {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    frequency: row.frequency,
    billingDay: row.billing_day,
    notifyDaysBefore: row.notify_days_before,
    createdAt: new Date(row.created_at),
  };
}

export async function listSubscriptions(): Promise<Subscription[]> {
  const { data, error } = await supabase.from('subscriptions').select('*');
  if (error) {
    throw new Error(`โหลดรายการ subscription ไม่สำเร็จ: ${error.message}`);
  }
  return (data ?? []).map(toDomain);
}

export interface SubscriptionInput {
  name: string;
  price: number;
  frequency: Frequency;
  billingDay: number;
  notifyDaysBefore: number;
}

export async function createSubscription(input: SubscriptionInput): Promise<Subscription> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from('subscriptions')
    .insert({
      user_id: userId,
      name: input.name,
      price: input.price,
      frequency: input.frequency,
      billing_day: input.billingDay,
      notify_days_before: input.notifyDaysBefore,
    })
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`เพิ่ม subscription ไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}

export async function updateSubscription(
  id: string,
  input: SubscriptionInput,
): Promise<Subscription> {
  const { data, error } = await supabase
    .from('subscriptions')
    .update({
      name: input.name,
      price: input.price,
      frequency: input.frequency,
      billing_day: input.billingDay,
      notify_days_before: input.notifyDaysBefore,
    })
    .eq('id', id)
    .select('*')
    .single();
  if (error || !data) {
    throw new Error(`แก้ไข subscription ไม่สำเร็จ: ${error?.message ?? 'unknown error'}`);
  }
  return toDomain(data);
}

export async function deleteSubscription(id: string): Promise<void> {
  const { error } = await supabase.from('subscriptions').delete().eq('id', id);
  if (error) {
    throw new Error(`ลบ subscription ไม่สำเร็จ: ${error.message}`);
  }
}
