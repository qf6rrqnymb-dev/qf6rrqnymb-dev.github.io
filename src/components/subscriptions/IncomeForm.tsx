import { useState } from 'react';
import { parseAmount } from '../../lib/currency';
import { Modal } from '../ui/Modal';
import { CurrencyInput } from '../ui/CurrencyInput';
import { ErrorText } from '../ui/ErrorText';

/** IncomeEditView.swift. Validation is `>= 0` (E14) — the ONE form in this app
 *  that allows 0, unlike every price/amount field elsewhere which requires > 0. */
interface IncomeFormProps {
  initialIncome: number;
  onSave: (value: number) => void;
  onClose: () => void;
  /** Error from the mutation (onError) OR from the "settings not loaded yet"
   *  race condition — both surfaced by SubscriptionsPage instead of the old
   *  silent no-op-then-close (REVIEW.md MINOR finding). */
  submitError?: string;
  /** True while this form's mutation is in flight (see SubscriptionForm for rationale). */
  isSaving?: boolean;
}

export function IncomeForm({ initialIncome, onSave, onClose, submitError, isSaving = false }: IncomeFormProps) {
  const [text, setText] = useState(initialIncome > 0 ? String(initialIncome) : '');
  const [error, setError] = useState('');
  const displayError = error || submitError;

  function handleSave() {
    const value = parseAmount(text);
    if (value === null || value < 0) {
      setError('กรุณากรอกตัวเลขที่ถูกต้อง');
      return;
    }
    setError('');
    onSave(value);
  }

  return (
    <Modal
      title="แก้ไขรายได้"
      onClose={onClose}
      headerAction={
        <button onClick={handleSave} disabled={isSaving} className="font-bold text-accent disabled:opacity-40">
          {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
        </button>
      }
    >
      <div className="flex flex-col gap-sm">
        <p className="text-sm text-ink-secondary">รายได้ต่อเดือน</p>
        <CurrencyInput value={text} onChange={setText} autoFocus />
        {displayError && <ErrorText>{displayError}</ErrorText>}
      </div>
    </Modal>
  );
}
