import { useState } from 'react';
import { formatCurrency } from '../lib/currency';
import { getErrorMessage } from '../lib/errors';
import { filterEntriesByPayment, type EntryFilter } from '../domain/budget';
import type { BudgetEntry } from '../types/domain';
import { PAYMENT_TYPE_LABEL } from '../types/domain';
import {
  useBudgetEntries,
  useBudgetPots,
  useCreateBudgetEntry,
  useDeleteBudgetEntry,
  useUpdateBudgetEntry,
  useUpdateBudgetSettings,
} from '../hooks/useBudget';
import { AppHeader } from '../components/layout/AppHeader';
import { BudgetRingCard } from '../components/budget/BudgetRingCard';
import { BudgetEntryRow } from '../components/budget/BudgetEntryRow';
import { BudgetEntryForm } from '../components/budget/BudgetEntryForm';
import { BudgetSettingsForm } from '../components/budget/BudgetSettingsForm';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Icon } from '../components/ui/Icon';

// BudgetView.swift:107-111 — 3 fixed period choices.
const PERIOD_OPTIONS = [
  { value: '0', label: 'เดือนนี้' },
  { value: '1', label: 'เดือนที่แล้ว' },
  { value: '2', label: '2 เดือนก่อน' },
];

// PLAN-v2-fixes.md T-A1 — labels reuse PAYMENT_TYPE_LABEL so the Thai strings
// aren't duplicated in two places.
const ENTRY_FILTER_OPTIONS = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'cash', label: PAYMENT_TYPE_LABEL.cash },
  { value: 'card', label: PAYMENT_TYPE_LABEL.card },
] as const;

export function BudgetPage() {
  const [periodOffset, setPeriodOffset] = useState(0);
  const { pots, isLoading, isError, error, setting, refetch } = useBudgetPots(periodOffset);
  const entriesQuery = useBudgetEntries();
  const createEntry = useCreateBudgetEntry();
  const updateEntry = useUpdateBudgetEntry();
  const deleteEntry = useDeleteBudgetEntry();
  const updateSettings = useUpdateBudgetSettings();

  const [showAddEntry, setShowAddEntry] = useState(false);
  const [editingEntry, setEditingEntry] = useState<BudgetEntry | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  // PLAN-v2-fixes.md A3 — intentionally NOT reset when periodOffset changes,
  // so the chosen filter survives switching between เดือนนี้/เดือนที่แล้ว/2เดือนก่อน.
  const [entryFilter, setEntryFilter] = useState<EntryFilter>('all');
  // Only one form modal is ever open at a time on this page.
  const [formError, setFormError] = useState('');
  // Row-level entry deletes have no modal to keep open on failure — surfaced
  // via a dismissible top banner instead (REVIEW.md MAJOR finding).
  const [bannerError, setBannerError] = useState('');

  // Entries actually shown below the rings must use the SAME filtered set the
  // rings were computed from — recompute the period boundaries via the pots
  // result rather than re-deriving them here (avoids any chance of drift).
  const entriesInPeriod = (entriesQuery.data ?? []).filter(
    (e) => pots && e.entryDate >= pots.period.start && e.entryDate < pots.period.end,
  );
  // Presentation-only filter (เงินสด/บัตร/ทั้งหมด) — never feeds back into
  // computeBudgetPots(), so the rings/totals above stay unaffected (A1).
  const visibleEntries = filterEntriesByPayment(entriesInPeriod, entryFilter);

  if (isLoading) {
    return (
      <div className="flex h-full flex-col">
        <AppHeader title="Budget" />
        <p className="p-2xl text-ink-tertiary">กำลังโหลด...</p>
      </div>
    );
  }

  // REVIEW.md MAJOR finding: the old check was `isLoading || !pots || !setting`
  // — once loading finished, a genuine query failure left `pots`/`setting`
  // permanently null/undefined, so the page got stuck showing "กำลังโหลด..."
  // forever instead of an error. isError must be its own branch.
  if (isError || !pots || !setting) {
    return (
      <div className="flex h-full flex-col">
        <AppHeader title="Budget" />
        <ErrorState error={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {bannerError && <ErrorBanner message={bannerError} onDismiss={() => setBannerError('')} />}
      <AppHeader
        title="Budget"
        action={
          <button onClick={() => setShowSettings(true)} aria-label="ตั้งค่างบ" className="text-accent">
            <Icon name="gear" size={22} />
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto pb-2xl">
        {/* progressSection — BudgetView.swift:206-248 */}
        <div className="flex flex-col items-center gap-lg px-2xl py-lg">
          <div className="flex w-full gap-2xl">
            <BudgetRingCard title="เงินสด" icon="banknote" pot={pots.cash} base="accent" />
            <BudgetRingCard title="บัตร" icon="creditcard" pot={pots.card} base="ink" />
          </div>

          {pots.subscriptionFixedCost > 0 && (
            <p className="text-xs text-ink-tertiary">
              รวม Subscription {formatCurrency(pots.subscriptionFixedCost)} ในฝั่งบัตร
            </p>
          )}
          {/* != 0, including negative (E17 wording) */}
          {pots.transferPoolBalance !== 0 && (
            <p className="text-xs text-ink-tertiary">
              รวมเงินรับโอน {formatCurrency(pots.transferPoolBalance)} ในฝั่งเงินสด
            </p>
          )}
          <p className="text-sm text-ink-quaternary">รีเซ็ต {pots.resetLabel}</p>
        </div>

        <div className="px-2xl">
          <Button onClick={() => setShowAddEntry(true)} className="flex items-center justify-center gap-xs">
            <Icon name="plus" size={18} />
            เพิ่มรายการ
          </Button>
        </div>

        <div className="px-2xl pt-lg">
          <p className="mb-sm text-xs text-ink-tertiary">ประวัติรายการ</p>
          <SegmentedControl
            options={PERIOD_OPTIONS}
            value={String(periodOffset)}
            onChange={(v) => setPeriodOffset(Number(v))}
          />
          <div className="mt-sm">
            <SegmentedControl options={ENTRY_FILTER_OPTIONS} value={entryFilter} onChange={setEntryFilter} />
          </div>
        </div>

        <div className="px-2xl">
          {entriesInPeriod.length === 0 ? (
            <EmptyState icon="chart-pie" title="ยังไม่มีรายการในรอบนี้" hint="" />
          ) : visibleEntries.length === 0 ? (
            <EmptyState
              icon="chart-pie"
              title={`ไม่มีรายการ${PAYMENT_TYPE_LABEL[entryFilter as 'cash' | 'card']}ในรอบนี้`}
              hint='กด "ทั้งหมด" เพื่อดูรายการทุกประเภท'
            />
          ) : (
            <div className="divide-y divide-ink-hairline">
              {visibleEntries.map((entry) => (
                <BudgetEntryRow
                  key={entry.id}
                  entry={entry}
                  onEdit={() => setEditingEntry(entry)}
                  onDelete={() =>
                    deleteEntry.mutate(entry.id, {
                      onError: (err) => setBannerError(getErrorMessage(err)),
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showAddEntry && (
        <BudgetEntryForm
          submitError={formError}
          isSaving={createEntry.isPending}
          onSave={(input) => {
            setFormError('');
            // Wait for the result before closing — a failed insert must NOT
            // look identical to a successful one (REVIEW.md MAJOR finding).
            createEntry.mutate(input, {
              onSuccess: () => setShowAddEntry(false),
              onError: (err) => setFormError(getErrorMessage(err)),
            });
          }}
          onClose={() => {
            setShowAddEntry(false);
            setFormError('');
          }}
        />
      )}

      {editingEntry && (
        <BudgetEntryForm
          initial={editingEntry}
          submitError={formError}
          isSaving={updateEntry.isPending || deleteEntry.isPending}
          onSave={(input) => {
            setFormError('');
            updateEntry.mutate(
              { id: editingEntry.id, input },
              {
                onSuccess: () => setEditingEntry(null),
                onError: (err) => setFormError(getErrorMessage(err)),
              },
            );
          }}
          onDelete={() => {
            setFormError('');
            deleteEntry.mutate(editingEntry.id, {
              onSuccess: () => setEditingEntry(null),
              onError: (err) => setFormError(getErrorMessage(err)),
            });
          }}
          onClose={() => {
            setEditingEntry(null);
            setFormError('');
          }}
        />
      )}

      {showSettings && (
        <BudgetSettingsForm
          setting={setting}
          submitError={formError}
          isSaving={updateSettings.isPending}
          onSave={(input) => {
            setFormError('');
            updateSettings.mutate(
              { id: setting.id, input },
              {
                onSuccess: () => setShowSettings(false),
                onError: (err) => setFormError(getErrorMessage(err)),
              },
            );
          }}
          onClose={() => {
            setShowSettings(false);
            setFormError('');
          }}
        />
      )}
    </div>
  );
}
