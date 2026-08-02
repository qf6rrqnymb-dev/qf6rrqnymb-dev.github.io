import { supabase } from '../lib/supabase';

/**
 * Every insert needs `user_id` filled in explicitly (RLS's `with check` policy
 * requires `auth.uid() = user_id` to already match on the row being written —
 * it can't fill the column in for us). Shared by every file in src/data/.
 */
export async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw new Error(`อ่านข้อมูลผู้ใช้ไม่สำเร็จ: ${error.message}`);
  }
  if (!data.user) {
    throw new Error('ยังไม่ได้เข้าสู่ระบบ');
  }
  return data.user.id;
}
