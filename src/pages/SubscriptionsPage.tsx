import { useState } from 'react';
import { sortByMonthlyDesc } from '../domain/subscription';
import { getErrorMessage } from '../lib/errors';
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
import { ErrorState } from '../components/ui/ErrorState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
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
  // Only one form modal is ever open at a time on this page, so one error slot
  // per "kind" is enough — cleared whenever a modal opens/closes/retries.
  const [formError, setFormError] = useState('');
  // Row-level deletes have no modal to keep open on failure — surfaced via a
  // dismissible top banner instead (REVIEW.md MAJOR finding).
  const [bannerError, setBannerError] = useState('');

  // REVIEW.md MAJOR finding: this page used to fall straight through to
  // `?? []`, so a failed query looked exactly like "no subscriptions yet".
  // isLoading / isError / success-with-data must be three distinct states.
  const isLoading = subscriptionsQuery.isLoading || settingsQuery.isLoading;
  const isError = subscriptionsQuery.isError || settingsQuery.isError;
  const queryError = subscriptionsQuery.error ?? settingsQuery.error;

  if (isLoading) {
    return (
      <div className="flex h-full flex-col">
        <AppHeader title="Subscriptions" />
        <p className="p-2xl text-ink-tertiary">กำลังโหลด...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-full flex-col">
        <AppHeader title="Subscriptions" />
        <ErrorState
          error={queryError}
          onRetry={() => {
            subscriptionsQuery.refetch();
            settingsQuery.refetch();
          }}
        />
      </div>
    );
  }

  // DashboardView.swift:27-29 — sorted by monthlyAmount desc, not createdAt.
  const sortedSubs = sortByMonthlyDesc(subscriptionsQuery.data ?? []);
  const income = settingsQuery.data?.monthlyIncome ?? 0;

  return (
    <div className="flex h-full flex-col">
      {bannerError && <ErrorBanner message={bannerError} onDismiss={() => setBannerError('')} />}
      <AppHeader
        title="Subscriptions"
        action={
          <button onClick={() => setShowAddForm(true)} aria-label="เพิ่ม Subscription" className="text-accent">
            <Icon name="plus" size={24} />
          </button>
        }
      />

      {/* min-h-0: without it a flex item's default min-height:auto stops it
          from shrinking below its content, so the list would overflow this
          scroller instead of scrolling inside it (PLAN-v2-fixes.md T-B5). */}
      <div className="min-h-0 flex-1 overflow-y-auto">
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
                onDelete={() =>
                  deleteMutation.mutate(sub.id, {
                    onError: (err) => setBannerError(getErrorMessage(err)),
                  })
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Last flex child of this `flex h-full flex-col` page — sits above
          TabBar automatically, no need to hardcode TabBar's height
          (PLAN-v2-fixes.md T-B5/D7 — the old fixed bottom-[56px] was already
          off by 1px and would only get worse once TabBar grew via safe-area). */}
      <div className="mx-auto w-full max-w-lg shrink-0">
        <SummarySheet
          subscriptions={sortedSubs}
          income={income}
          isExpanded={summaryExpanded}
          onToggle={() => setSummaryExpanded((v) => !v)}
        />
      </div>

      {showAddForm && (
        <SubscriptionForm
          submitError={formError}
          isSaving={createMutation.isPending}
          onSave={(input) => {
            setFormError('');
            // Wait for the mutation's result before closing — a failed insert
            // must NOT look identical to a successful one (REVIEW.md MAJOR finding).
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

      {editingSub && (
        <SubscriptionForm
          initial={editingSub}
          submitError={formError}
          isSaving={updateMutation.isPending || deleteMutation.isPending}
          onSave={(input) => {
            setFormError('');
            updateMutation.mutate(
              { id: editingSub.id, input },
              {
                onSuccess: () => setEditingSub(null),
                onError: (err) => setFormError(getErrorMessage(err)),
              },
            );
          }}
          onDelete={() => {
            setFormError('');
            deleteMutation.mutate(editingSub.id, {
              onSuccess: () => setEditingSub(null),
              onError: (err) => setFormError(getErrorMessage(err)),
            });
          }}
          onClose={() => {
            setEditingSub(null);
            setFormError('');
          }}
        />
      )}

      {showIncomeForm && (
        <IncomeForm
          initialIncome={income}
          submitError={formError}
          isSaving={updateSettingsMutation.isPending}
          onSave={(value) => {
            setFormError('');
            // REVIEW.md MINOR finding: settingsQuery.data could still be
            // undefined here on a first-load race — surface that instead of
            // silently no-op-ing and closing the modal as if it saved.
            if (!settingsQuery.data) {
              setFormError('ยังโหลดข้อมูลไม่เสร็จ กรุณาลองใหม่อีกครั้ง');
              return;
            }
            updateSettingsMutation.mutate(
              { id: settingsQuery.data.id, input: { monthlyIncome: value } },
              {
                onSuccess: () => setShowIncomeForm(false),
                onError: (err) => setFormError(getErrorMessage(err)),
              },
            );
          }}
          onClose={() => {
            setShowIncomeForm(false);
            setFormError('');
          }}
        />
      )}
    </div>
  );
}
