import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getOrCreateBudgetSettings,
  updateBudgetSettings,
  type BudgetSettingUpdateInput,
} from '../data/budgetSettings';
import {
  createBudgetEntry,
  deleteBudgetEntry,
  listBudgetEntries,
  updateBudgetEntry,
  type BudgetEntryInput,
} from '../data/budgetEntries';
import { computeBudgetPots } from '../domain/budget';
import { useSubscriptions } from './useSubscriptions';
import { useTransfers } from './useTransfers';

export const BUDGET_SETTINGS_KEY = ['budgetSettings'];
export const BUDGET_ENTRIES_KEY = ['budgetEntries'];

// Reused by SubscriptionsPage (T6, needs monthly_income) AND BudgetPage (T7,
// needs all the limits) — one query key, one row per user (schema.sql unique
// constraint), so both pages always see the same settings.
export function useBudgetSettings() {
  return useQuery({ queryKey: BUDGET_SETTINGS_KEY, queryFn: getOrCreateBudgetSettings });
}

export function useUpdateBudgetSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BudgetSettingUpdateInput }) =>
      updateBudgetSettings(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: BUDGET_SETTINGS_KEY }),
  });
}

export function useBudgetEntries() {
  return useQuery({ queryKey: BUDGET_ENTRIES_KEY, queryFn: listBudgetEntries });
}

export function useCreateBudgetEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BudgetEntryInput) => createBudgetEntry(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: BUDGET_ENTRIES_KEY }),
  });
}

export function useUpdateBudgetEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BudgetEntryInput }) =>
      updateBudgetEntry(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: BUDGET_ENTRIES_KEY }),
  });
}

export function useDeleteBudgetEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBudgetEntry(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: BUDGET_ENTRIES_KEY }),
  });
}

/**
 * Composite hook for BudgetPage (T7): pulls entries + subscriptions + transfers
 * + settings together and runs them through the pure computeBudgetPots()
 * (domain/budget.ts) — all the actual math lives there, this hook is just data
 * plumbing + loading-state aggregation.
 */
export function useBudgetPots(periodOffset: number) {
  const entriesQuery = useBudgetEntries();
  const subscriptionsQuery = useSubscriptions();
  const transfersQuery = useTransfers();
  const settingsQuery = useBudgetSettings();

  const isLoading =
    entriesQuery.isLoading || subscriptionsQuery.isLoading || transfersQuery.isLoading || settingsQuery.isLoading;
  // REVIEW.md MAJOR finding: BudgetPage used to only check `isLoading`, so a
  // genuine query failure (isLoading false, data still undefined) fell through
  // to the "กำลังโหลด..." branch forever instead of showing an error. `isError`
  // must be checked as its own state, distinct from both loading and success.
  const isError =
    entriesQuery.isError || subscriptionsQuery.isError || transfersQuery.isError || settingsQuery.isError;
  const error = entriesQuery.error ?? subscriptionsQuery.error ?? transfersQuery.error ?? settingsQuery.error;

  const pots =
    entriesQuery.data && subscriptionsQuery.data && transfersQuery.data && settingsQuery.data
      ? computeBudgetPots({
          entries: entriesQuery.data,
          subscriptions: subscriptionsQuery.data,
          transfers: transfersQuery.data,
          setting: settingsQuery.data,
          periodOffset,
        })
      : null;

  // Retries all four underlying queries — used by the "ลองใหม่" button in
  // BudgetPage's error state.
  function refetch() {
    entriesQuery.refetch();
    subscriptionsQuery.refetch();
    transfersQuery.refetch();
    settingsQuery.refetch();
  }

  return { pots, isLoading, isError, error, setting: settingsQuery.data, refetch };
}
