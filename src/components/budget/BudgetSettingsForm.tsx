import { useState } from 'react';
import { parseAmount } from '../../lib/currency';
import type { BudgetSetting } from '../../types/domain';
import type { BudgetSettingUpdateInput } from '../../data/budgetSettings';
import { Modal } from '../ui/Modal';
import { CurrencyInput } from '../ui/CurrencyInput';
import { Select } from '../ui/Select';
import { ErrorText } from '../ui/ErrorText';

const RESET_DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => ({ value: i + 1, label: `วันที่ ${i + 1}` }));
const THRESHOLD_OPTIONS = [
  { value: 0.1, label: '10%' },
  { value: 0.2, label: '20%' },
  { value: 0.3, label: '30%' },
];

/**
 * BudgetSettingsView (private struct in BudgetView.swift:337-419).
 *
 * E15 — iOS silently drops an unparseable/<=0 limit and closes the sheet with
 * no feedback (BudgetView.swift:410-418). PLAN.md decides the web version
 * should show an inline error instead (consistent with every other form here,
 * and with the global "always show why" error-handling rule) — this is an
 * intentional improvement, not a missed port.
 */
interface BudgetSettingsFormProps {
  setting: BudgetSetting;
  onSave: (input: BudgetSettingUpdateInput) => void;
  onClose: () => void;
}

export function BudgetSettingsForm({ setting, onSave, onClose }: BudgetSettingsFormProps) {
  const [cashText, setCashText] = useState(String(setting.cashMonthlyLimit));
  const [cardText, setCardText] = useState(String(setting.cardMonthlyLimit));
  const [resetDay, setResetDay] = useState(setting.resetDay);
  const [threshold, setThreshold] = useState(setting.warningThreshold);
  const [error, setError] = useState('');

  function handleSave() {
    const cash = parseAmount(cashText);
    if (cash === null || cash <= 0) {
      setError('วงเงินสดต้องมากกว่า 0');
      return;
    }
    const card = parseAmount(cardText);
    if (card === null || card <= 0) {
      setError('วงเงินบัตรต้องมากกว่า 0');
      return;
    }
    onSave({
      cashMonthlyLimit: cash,
      cardMonthlyLimit: card,
      resetDay,
      warningThreshold: threshold,
    });
  }

  return (
    <Modal
      title="ตั้งค่างบ"
      onClose={onClose}
      headerAction={
        <button onClick={handleSave} className="font-bold text-accent">
          เสร็จ
        </button>
      }
    >
      <div className="flex flex-col gap-lg">
        <div>
          <p className="mb-sm text-sm text-ink-secondary">วงเงินสด / เดือน</p>
          <CurrencyInput value={cashText} onChange={setCashText} placeholder="8000" />
        </div>
        <div>
          <p className="mb-sm text-sm text-ink-secondary">วงเงินบัตร / เดือน</p>
          <CurrencyInput value={cardText} onChange={setCardText} placeholder="7000" />
        </div>
        <div>
          <p className="mb-sm text-sm text-ink-secondary">วันรีเซ็ตทุกเดือน</p>
          <Select options={RESET_DAY_OPTIONS} value={resetDay} onChange={setResetDay} />
        </div>
        <div>
          <p className="mb-sm text-sm text-ink-secondary">เตือนเมื่อเหลือ</p>
          <Select options={THRESHOLD_OPTIONS} value={threshold} onChange={setThreshold} />
          <p className="mt-xs text-xs text-ink-quaternary">
            แจ้งเตือนแยกกันเมื่อวงเงินสดหรือวงบัตรเหลือต่ำกว่าเปอร์เซ็นต์ที่ตั้งไว้
          </p>
        </div>
        {error && <ErrorText>{error}</ErrorText>}
      </div>
    </Modal>
  );
}
