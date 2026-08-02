import { useState } from 'react';
import { sortByMonthlyDesc } from '../domain/subscription';
import type { Subscription } from '../types/domain';
import {
  useCreateSubscription,
  useDeleteSubscription,
  useSubscriptions,
  useUpdateSubscription,
} from '../hooks/useSubscriptions';
import { useBudgetSettings, useUpdateBudgetSettings } from '../hooks/useBudget';
import { AppHeader } from '../components/layout/AppHeader';
import { SubscriptionRow } from '../components/subscriptions/SubscriptionRow';
import { SubscriptionForm } from '../components/subscriptions/SubscriptionForm';
import { IncomeBlock } from '../components/subscriptions/IncomeBlock';
import { IncomeForm } from '../components/subscriptions/IncomeForm';
import { SummarySheet } from '../components/subscriptions/SummarySheet';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';

export function SubscriptionsPage() {
  const subscriptionsQuery = useSubscriptions();
  const settingsQuery = useBudgetSettings();
  const createMutation = useCreateSubscription();
  const updateMutation = useUpdateSubscription();
  const deleteMutation = useDeleteSubscription();
  const updateSettingsMutation = useUpdateBudgetSettings();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);

  // DashboardView.swift:27-29 — sorted by monthlyAmount desc, not createdAt.
  const sortedSubs = sortByMonthlyDesc(subscriptionsQuery.data ?? []);
  const income = settingsQuery.data?.monthlyIncome ?? 0;

  return (
    <div className="flex h-full flex-col">
      <AppHeader
        title="Subscriptions"
        action={
          <button onClick={() => setShowAddForm(true)} aria-label="เพิ่ม Subscription" className="text-accent">
            <Icon name="plus" size={24} />
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto pb-40">
        <IncomeBlock income={income} onEdit={() => setShowIncomeForm(true)} />

        {sortedSubs.length === 0 ? (
          <EmptyState icon="list" title="ยังไม่มี Subscription" hint="กด + เพื่อเพิ่มบริการแรก" />
        ) : (
          <div className="divide-y divide-ink-hairline px-2xl">
            {sortedSubs.map((sub) => (
              <SubscriptionRow
                key={sub.id}
                sub={sub}
                onEdit={() => setEditingSub(sub)}
                onDelete={() => deleteMutation.mutate(sub.id)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[56px] mx-auto max-w-lg">
        <SummarySheet
          subscriptions={sortedSubs}
          income={income}
          isExpanded={summaryExpanded}
          onToggle={() => setSummaryExpanded((v) => !v)}
        />
      </div>

      {showAddForm && (
        <SubscriptionForm
          onSave={(input) => {
            createMutation.mutate(input);
            setShowAddForm(false);
          }}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {editingSub && (
        <SubscriptionForm
          initial={editingSub}
          onSave={(input) => {
            updateMutation.mutate({ id: editingSub.id, input });
            setEditingSub(null);
          }}
          onDelete={() => {
            deleteMutation.mutate(editingSub.id);
            setEditingSub(null);
          }}
          onClose={() => setEditingSub(null)}
        />
      )}

      {showIncomeForm && (
        <IncomeForm
          initialIncome={income}
          onSave={(value) => {
            if (settingsQuery.data) {
              updateSettingsMutation.mutate({
                id: settingsQuery.data.id,
                input: { monthlyIncome: value },
              });
            }
            setShowIncomeForm(false);
          }}
          onClose={() => setShowIncomeForm(false)}
        />
      )}
    </div>
  );
}
