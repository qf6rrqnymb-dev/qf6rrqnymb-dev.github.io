import type { ReactNode } from 'react';

/** Stands in for SwiftUI's `.sheet(...)` (AddSubscriptionView, AddBudgetEntryView, etc). */
interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Rendered on the right of the header, e.g. a "บันทึก" save button. */
  headerAction?: ReactNode;
}

export function Modal({ title, onClose, children, headerAction }: ModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-primary/40 sm:items-center"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-lg bg-paper shadow-sheet sm:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-hairline px-2xl py-md">
          <button onClick={onClose} className="text-sm text-ink-secondary">
            ยกเลิก
          </button>
          <h2 className="font-bold text-ink-primary">{title}</h2>
          <div className="min-w-[48px] text-right">{headerAction}</div>
        </div>
        <div className="px-2xl py-lg">{children}</div>
      </div>
    </div>
  );
}
