import { useState } from 'react';
import { parseAmount, formatCurrency } from '../../lib/currency';
import { FREQUENCY_LABEL, type Frequency } from '../../types/domain';
import type { Subscription } from '../../types/domain';
import type { SubscriptionInput } from '../../data/subscriptions';
import { Modal } from '../ui/Modal';
import { CurrencyInput } from '../ui/CurrencyInput';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Select } from '../ui/Select';
import { ErrorText } from '../ui/ErrorText';
import { Button } from '../ui/Button';

const BILLING_DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: i + 1,
  label: `วันที่ ${i + 1}`,
}));
const NOTIFY_DAYS_OPTIONS = Array.from({ length: 7 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1} วัน`,
}));
const FREQUENCY_OPTIONS: { value: Frequency; label: string }[] = [
  { value: 'monthly', label: FREQUENCY_LABEL.monthly },
  { value: 'yearly', label: FREQUENCY_LABEL.yearly },
];

interface SubscriptionFormProps {
  /** undefined = "add new"; provided = "edit" (AddSubscriptionView.swift's isNew). */
  initial?: Subscription;
  onSave: (input: SubscriptionInput) => void;
  onDelete?: () => void;
  onClose: () => void;
  /** Error from the mutation (onError), passed down by the page — kept
   *  separate from local validation `error` so a stale client-side message
   *  doesn't linger after the user fixes the input and the server rejects it
   *  for a different reason (or vice versa). */
  submitError?: string;
  /** True while the mutation this form triggered is in flight — disables the
   *  save/delete buttons so the modal can stay open without allowing a
   *  duplicate submit (REVIEW.md MAJOR finding: modal must wait for the
   *  result before closing). */
  isSaving?: boolean;
}

export function SubscriptionForm({
  initial,
  onSave,
  onDelete,
  onClose,
  submitError,
  isSaving = false,
}: SubscriptionFormProps) {
  const isNew = !initial;
  const [name, setName] = useState(initial?.name ?? '');
  const [priceText, setPriceText] = useState(initial && initial.price > 0 ? String(initial.price) : '');
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? 'monthly');
  const [billingDay, setBillingDay] = useState(initial?.billingDay ?? 1);
  const [notifyDaysBefore, setNotifyDaysBefore] = useState(initial?.notifyDaysBefore ?? 3);
  const [error, setError] = useState('');

  const parsedPrice = parseAmount(priceText);
  const displayError = error || submitError;

  function handleSave() {
    // AddSubscriptionView.swift:123-136 — trim name, strip "," from price, require > 0.
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('กรุณากรอกชื่อบริการ');
      return;
    }
    if (parsedPrice === null || parsedPrice <= 0) {
      setError('ราคาต้องมากกว่า 0');
      return;
    }
    setError(''); // clear any stale local validation message before handing off to the mutation
    onSave({ name: trimmedName, price: parsedPrice, frequency, billingDay, notifyDaysBefore });
  }

  return (
    <Modal
      title={isNew ? 'เพิ่ม Subscription' : 'แก้ไข Subscription'}
      onClose={onClose}
      headerAction={
        <button onClick={handleSave} disabled={isSaving} className="font-bold text-accent disabled:opacity-40">
          {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
        </button>
      }
    >
      <div className="flex flex-col gap-lg">
        <div className="flex flex-col gap-sm">
          <label className="text-sm text-ink-secondary" htmlFor="sub-name">
            ชื่อบริการ
          </label>
          <input
            id="sub-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ชื่อบริการ (เช่น Netflix)"
            className="rounded-md border border-ink-hairline bg-transparent px-md py-sm text-ink-primary outline-none focus:border-accent"
          />
          <CurrencyInput value={priceText} onChange={setPriceText} />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">ความถี่</p>
          <SegmentedControl options={FREQUENCY_OPTIONS} value={frequency} onChange={setFrequency} />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">วันตัดเงิน</p>
          <Select options={BILLING_DAY_OPTIONS} value={billingDay} onChange={setBillingDay} />
        </div>

        <div>
          <p className="mb-sm text-sm text-ink-secondary">แจ้งล่วงหน้า</p>
          <Select options={NOTIFY_DAYS_OPTIONS} value={notifyDaysBefore} onChange={setNotifyDaysBefore} />
        </div>

        {/* AddSubscriptionView.swift:69-82 — preview only when price parses > 0. */}
        {parsedPrice !== null && parsedPrice > 0 && (
          <div className="flex justify-between rounded-md bg-accent/12 px-md py-sm">
            <span className="text-ink-secondary">{frequency === 'monthly' ? 'ต่อปี' : 'เทียบต่อเดือน'}</span>
            <span className="font-bold text-accent">
              {formatCurrency(frequency === 'monthly' ? parsedPrice * 12 : parsedPrice / 12)}
            </span>
          </div>
        )}

        {displayError && <ErrorText>{displayError}</ErrorText>}

        {!isNew && onDelete && (
          <Button variant="destructive" onClick={onDelete} disabled={isSaving}>
            ลบ Subscription
          </Button>
        )}
      </div>
    </Modal>
  );
}
