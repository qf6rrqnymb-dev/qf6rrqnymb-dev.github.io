import { useState } from 'react';
import { parseAmount } from '../../lib/currency';
import { bangkokDate, bangkokParts } from '../../lib/dates';
import {
  BUDGET_CATEGORIES,
  BUDGET_CATEGORY_LABEL,
  PAYMENT_TYPES,
  PAYMENT_TYPE_LABEL,
  type BudgetCategory,
  type PaymentType,
} from '../../types/domain';
import type { BudgetEntry } from '../../types/domain';
import type { BudgetEntryInput } from '../../data/budgetEntries';
import { Modal } from '../ui/Modal';
import { CurrencyInput } from '../ui/CurrencyInput';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Select } from '../ui/Select';
import { ErrorText } from '../ui/ErrorText';
import { Button } from '../ui/Button';

const pad = (n: number) => String(n).padStart(2, '0');

/** datetime-local input works with plain wall-clock strings — since the app is
 *  pinned to Bangkok time (not browser time), we format/parse via bangkokParts/
 *  bangkokDate rather than the input's own (locale/browser-timezone) behavior. */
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

interface BudgetEntryFormProps {
  initial?: BudgetEntry;
  onSave: (input: BudgetEntryInput) => void;
  onDelete?: () => void;
  onClose: () => void;
  /** Error from the mutation (onError), passed down by BudgetPage. */
  submitError?: string;
  /** True while this form's mutation is in flight (see SubscriptionForm for rationale). */
  isSaving?: boolean;
}

export function BudgetEntryForm({
  initial,
  onSave,
  onDelete,
  onClose,
  submitError,
  isSaving = false,
}: BudgetEntryFormProps) {
  const isNew = !initial;
  const [name, setName] = useState(initial?.name ?? '');
  const [amountText, setAmountText] = useState(initial && initial.amount > 0 ? String(initial.amount) : '');
  // BudgetView.swift:90 — category default food, paymentType default cash.
  const [category, setCategory] = useState<BudgetCategory>(initial?.category ?? 'food');
  const [paymentType, setPaymentType] = useState<PaymentType>(initial?.paymentType ?? 'cash');
  const [dateValue, setDateValue] = useState(toDatetimeLocalValue(initial?.entryDate ?? new Date()));
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState('');
  const displayError = error || submitError;

  function handleSave() {
    // AddBudgetEntryView.swift:105-121
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('กรุณากรอกชื่อรายการ');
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
      paymentType,
      category,
      entryDate: fromDatetimeLocalValue(dateValue),
      note,
    });
  }

  return (
    <Modal
      title={isNew ? 'เพิ่มรายการ' : 'แก้ไขรายการ'}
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
            placeholder="ชื่อรายการ (เช่น อาหารกลางวัน)"
            className="rounded-md border border-ink-hairline bg-transparent px-md py-sm text-ink-primary outline-none focus:border-accent"
          />
          <CurrencyInput value={amountText} onChange={setAmountText} />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">หมวดหมู่</p>
          <Select
            options={BUDGET_CATEGORIES.map((c) => ({ value: c, label: BUDGET_CATEGORY_LABEL[c] }))}
            value={category}
            onChange={setCategory}
          />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">ประเภทชำระ</p>
          <SegmentedControl
            options={PAYMENT_TYPES.map((p) => ({ value: p, label: PAYMENT_TYPE_LABEL[p] }))}
            value={paymentType}
            onChange={setPaymentType}
          />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">วันที่</p>
          {/* AddBudgetEntryView.swift:59 — keeps hour+minute, not just a date. */}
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
