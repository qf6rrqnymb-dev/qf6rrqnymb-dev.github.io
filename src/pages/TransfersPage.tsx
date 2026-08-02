import { useState } from 'react';
import { computePoolBalance } from '../domain/transfers';
import { formatCurrency } from '../lib/currency';
import { getErrorMessage } from '../lib/errors';
import type { TransferEntry } from '../types/domain';
import {
  useCreateTransfer,
  useDeleteTransfer,
  useTransfers,
  useUpdateTransfer,
} from '../hooks/useTransfers';
import { AppHeader } from '../components/layout/AppHeader';
import { TransferRow } from '../components/transfers/TransferRow';
import { TransferForm } from '../components/transfers/TransferForm';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Icon } from '../components/ui/Icon';

export function TransfersPage() {
  const transfersQuery = useTransfers();
  const createMutation = useCreateTransfer();
  const updateMutation = useUpdateTransfer();
  const deleteMutation = useDeleteTransfer();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TransferEntry | null>(null);
  // Only one form modal is ever open at a time on this page.
  const [formError, setFormError] = useState('');
  // Row-level deletes have no modal to keep open on failure — surfaced via a
  // dismissible top banner instead (REVIEW.md MAJOR finding).
  const [bannerError, setBannerError] = useState('');

  if (transfersQuery.isLoading) {
    return (
      <div className="flex h-full flex-col">
        <AppHeader title="รับโอน" />
        <p className="p-2xl text-ink-tertiary">กำลังโหลด...</p>
      </div>
    );
  }

  // REVIEW.md MAJOR finding: this page used to fall straight through to
  // `?? []`, so a failed query looked exactly like "no transfers yet" instead
  // of an error the user could retry.
  if (transfersQuery.isError) {
    return (
      <div className="flex h-full flex-col">
        <AppHeader title="รับโอน" />
        <ErrorState error={transfersQuery.error} onRetry={() => transfersQuery.refetch()} />
      </div>
    );
  }

  const entries = transfersQuery.data ?? [];
  // Same computePoolBalance used by BudgetPage's effectiveCashLimit (PLAN.md §1.4) — never duplicated.
  const poolBalance = computePoolBalance(entries);

  return (
    <div className="flex h-full flex-col">
      {bannerError && <ErrorBanner message={bannerError} onDismiss={() => setBannerError('')} />}
      <AppHeader title="รับโอน" />

      <div className="flex-1 overflow-y-auto pb-2xl">
        <div className="flex flex-col items-center gap-3xs px-2xl py-lg">
          <p className="text-sm text-ink-tertiary">ยอดคงเหลือในกองนี้</p>
          <p className={`text-4xl font-bold ${poolBalance < 0 ? 'text-danger' : 'text-accent'}`}>
            {formatCurrency(poolBalance)}
          </p>
        </div>

        <div className="px-2xl">
          {/* TransfersView.swift:44-53 — only ever creates `incoming` (Q11: no outgoing-create button). */}
          <Button onClick={() => setShowAddForm(true)} className="flex items-center justify-center gap-xs">
            <Icon name="arrow-down-circle" size={18} />
            บันทึกรับโอน
          </Button>
        </div>

        <div className="px-2xl pt-lg">
          {entries.length === 0 ? (
            <EmptyState
              icon="transfer-arrows"
              title="ยังไม่มีรายการรับโอน"
              hint="กดปุ่มด้านบนเพื่อบันทึกรายการแรก"
            />
          ) : (
            <>
              <p className="mb-sm text-xs text-ink-tertiary">ประวัติ</p>
              <div className="divide-y divide-ink-hairline">
                {entries.map((entry) => (
                  <TransferRow
                    key={entry.id}
                    entry={entry}
                    onEdit={() => setEditingEntry(entry)}
                    onDelete={() =>
                      deleteMutation.mutate(entry.id, {
                        onError: (err) => setBannerError(getErrorMessage(err)),
                      })
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showAddForm && (
        <TransferForm
          submitError={formError}
          isSaving={createMutation.isPending}
          onSave={(input) => {
            setFormError('');
            // Wait for the result before closing — a failed insert must NOT
            // look identical to a successful one (REVIEW.md MAJOR finding).
            createMutation.mutate(input, {
              onSuccess: () => setShowAddForm(false),
              onError: (err) => setFormError(getErrorMessage(err)),
            });
          }}
          onClose={() => {
            setShowAddForm(false);
            setFormError('');
          }}
        />
      )}

      {editingEntry && (
        <TransferForm
          initial={editingEntry}
          submitError={formError}
          isSaving={updateMutation.isPending || deleteMutation.isPending}
          onSave={(input) => {
            setFormError('');
            updateMutation.mutate(
              { id: editingEntry.id, input },
              {
                onSuccess: () => setEditingEntry(null),
                onError: (err) => setFormError(getErrorMessage(err)),
              },
            );
          }}
          onDelete={() => {
            setFormError('');
            deleteMutation.mutate(editingEntry.id, {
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
    </div>
  );
}
