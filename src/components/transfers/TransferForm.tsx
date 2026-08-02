import { useState } from 'react';
import { parseAmount } from '../../lib/currency';
import { bangkokDate, bangkokParts } from '../../lib/dates';
import type { TransferEntry } from '../../types/domain';
import type { TransferInput } from '../../data/transfers';
import { Modal } from '../ui/Modal';
import { CurrencyInput } from '../ui/CurrencyInput';
import { ErrorText } from '../ui/ErrorText';
import { Button } from '../ui/Button';

const pad = (n: number) => String(n).padStart(2, '0');
function toDatetimeLocalValue(date: Date): string {
  const p = bangkokParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}
function fromDatetimeLocalValue(value: string): Date {
  const [datePart, timePart] = value.split('T');
  const [y, m, d] = (datePart ?? '').split('-').map(Number);
  const [h, min] = (timePart ?? '00:00').split(':').map(Number);
  return bangkokDate(y ?? 1970, m ?? 1, d ?? 1, h ?? 0, min ?? 0);
}

/** AddTransferView.swift. `entry` is always provided — new transfers are always
 *  `direction: 'incoming'` (PLAN.md Q11, "outgoing" is legacy/no create button),
 *  so isNew-vs-not is the only variable, unlike Subscription/BudgetEntry forms. */
interface TransferFormProps {
  initial?: TransferEntry;
  onSave: (input: TransferInput) => void;
  onDelete?: () => void;
  onClose: () => void;
  /** Error from the mutation (onError), passed down by TransfersPage. */
  submitError?: string;
  /** True while this form's mutation is in flight (see SubscriptionForm for rationale). */
  isSaving?: boolean;
}

export function TransferForm({
  initial,
  onSave,
  onDelete,
  onClose,
  submitError,
  isSaving = false,
}: TransferFormProps) {
  const isNew = !initial;
  const direction = initial?.direction ?? 'incoming';
  const isIncoming = direction === 'incoming';
  const nameLabel = isIncoming ? 'ชื่อคนโอน' : 'รายการที่ใช้จ่าย';
  const title = (isNew ? 'บันทึก' : 'แก้ไข') + (isIncoming ? 'รับโอน' : 'ใช้จ่าย');

  const [name, setName] = useState(initial?.name ?? '');
  const [amountText, setAmountText] = useState(initial && initial.amount > 0 ? String(initial.amount) : '');
  const [dateValue, setDateValue] = useState(toDatetimeLocalValue(initial?.entryDate ?? new Date()));
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState('');
  const displayError = error || submitError;

  function handleSave() {
    // AddTransferView.swift:92-105
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(`กรุณากรอก${nameLabel}`);
      return;
    }
    const amount = parseAmount(amountText);
    if (amount === null || amount <= 0) {
      setError('ยอดเงินต้องมากกว่า 0');
      return;
    }
    setError('');
    onSave({
      name: trimmedName,
      amount,
      direction,
      entryDate: fromDatetimeLocalValue(dateValue),
      note,
    });
  }

  return (
    <Modal
      title={title}
      onClose={onClose}
      headerAction={
        <button onClick={handleSave} disabled={isSaving} className="font-bold text-accent disabled:opacity-40">
          {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
        </button>
      }
    >
      <div className="flex flex-col gap-lg">
        <div className="flex flex-col gap-sm">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={nameLabel}
            className="rounded-md border border-ink-hairline bg-transparent px-md py-sm text-ink-primary outline-none focus:border-accent"
          />
          <CurrencyInput value={amountText} onChange={setAmountText} />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">วันที่</p>
          <input
            type="datetime-local"
            value={dateValue}
            onChange={(e) => setDateValue(e.target.value)}
            className="w-full rounded-md border border-ink-hairline bg-paper px-md py-sm text-ink-primary outline-none focus:border-accent"
          />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">บันทึกเพิ่มเติม</p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="โน้ต (ไม่บังคับ)"
            rows={2}
            className="w-full rounded-md border border-ink-hairline bg-transparent px-md py-sm text-ink-primary outline-none focus:border-accent"
          />
        </div>

        {displayError && <ErrorText>{displayError}</ErrorText>}

        {!isNew && onDelete && (
          <Button variant="destructive" onClick={onDelete} disabled={isSaving}>
            ลบรายการ
          </Button>
        )}
      </div>
    </Modal>
  );
}
