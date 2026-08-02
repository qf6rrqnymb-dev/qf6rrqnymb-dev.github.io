import { useState } from 'react';
import { computePoolBalance } from '../domain/transfers';
import { formatCurrency } from '../lib/currency';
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
import { Icon } from '../components/ui/Icon';

export function TransfersPage() {
  const transfersQuery = useTransfers();
  const createMutation = useCreateTransfer();
  const updateMutation = useUpdateTransfer();
  const deleteMutation = useDeleteTransfer();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TransferEntry | null>(null);

  const entries = transfersQuery.data ?? [];
  // Same computePoolBalance used by BudgetPage's effectiveCashLimit (PLAN.md §1.4) — never duplicated.
  const poolBalance = computePoolBalance(entries);

  return (
    <div className="flex h-full flex-col">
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
                    onDelete={() => deleteMutation.mutate(entry.id)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showAddForm && (
        <TransferForm
          onSave={(input) => {
            createMutation.mutate(input);
            setShowAddForm(false);
          }}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {editingEntry && (
        <TransferForm
          initial={editingEntry}
          onSave={(input) => {
            updateMutation.mutate({ id: editingEntry.id, input });
            setEditingEntry(null);
          }}
          onDelete={() => {
            deleteMutation.mutate(editingEntry.id);
            setEditingEntry(null);
          }}
          onClose={() => setEditingEntry(null)}
        />
      )}
    </div>
  );
}
