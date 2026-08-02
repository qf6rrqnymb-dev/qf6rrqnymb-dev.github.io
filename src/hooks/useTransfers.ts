import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTransfer,
  deleteTransfer,
  listTransfers,
  updateTransfer,
  type TransferInput,
} from '../data/transfers';

// Shared by both the Transfers page and the Budget page (effectiveCashLimit) —
// one query key means a mutation from either page invalidates both (PLAN.md
// T7/T8 acceptance: "เพิ่มเงินรับโอน → effectiveCashLimit ... invalidate query ข้ามหน้าได้").
export const TRANSFERS_KEY = ['transfers'];

export function useTransfers() {
  return useQuery({ queryKey: TRANSFERS_KEY, queryFn: listTransfers });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TransferInput) => createTransfer(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: TRANSFERS_KEY }),
  });
}

export function useUpdateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TransferInput }) => updateTransfer(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: TRANSFERS_KEY }),
  });
}

export function useDeleteTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTransfer(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: TRANSFERS_KEY }),
  });
}
