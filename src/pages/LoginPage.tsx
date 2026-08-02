import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type SendState = 'idle' | 'sending' | 'sent' | 'error';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<SendState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setState('error');
      setErrorMessage('กรุณากรอกอีเมล');
      return;
    }

    setState('sending');
    try {
      // emailRedirectTo must be a bare origin + '/' (PLAN.md §0.5) — no `#/...` —
      // Supabase appends its own `?code=...` and detectSessionInUrl handles the rest.
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: `${window.location.origin}/` },
      });
      if (error) throw error;
      setState('sent');
    } catch (err) {
      setState('error');
      setErrorMessage(err instanceof Error ? err.message : 'ส่งลิงก์ไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  }

  return (
    <div className="flex h-full items-center justify-center bg-paper px-2xl">
      <div className="w-full max-w-sm">
        <h1 className="mb-2xl text-center text-xl font-bold text-ink-primary">SubTracker</h1>

        {state === 'sent' ? (
          <p className="text-center text-sm text-ink-secondary">
            ส่งลิงก์เข้าสู่ระบบไปที่ <span className="text-ink-primary">{email}</span> แล้ว
            เปิดอีเมลแล้วกดลิงก์เพื่อเข้าใช้งาน
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-md border border-ink-hairline bg-transparent px-md py-sm text-ink-primary outline-none focus:border-accent"
              disabled={state === 'sending'}
            />
            {state === 'error' && <p className="text-sm text-danger">{errorMessage}</p>}
            <button
              type="submit"
              disabled={state === 'sending'}
              className="rounded-md bg-accent px-md py-sm font-bold text-paper disabled:opacity-40"
            >
              {state === 'sending' ? 'กำลังส่ง...' : 'ส่งลิงก์เข้าสู่ระบบ'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
