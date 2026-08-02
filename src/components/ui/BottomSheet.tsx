import type { ReactNode } from 'react';
import { Icon } from './Icon';

/**
 * Stands in for DashboardView's draggable SummarySheetView. PLAN.md Q4 —
 * v1 intentionally does NOT implement the drag gesture, just a button that
 * toggles expanded/collapsed (the "isExpanded only renders details" logic
 * from SummarySheetView.swift:84-128 is preserved either way).
 */
interface BottomSheetProps {
  /** Always-visible summary content. */
  collapsed: ReactNode;
  /** Only rendered while expanded — mirrors "no leak while collapsed" (SummarySheetView.swift:84). */
  expanded: ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
}

export function BottomSheet({ collapsed, expanded, isExpanded, onToggle }: BottomSheetProps) {
  return (
    <div className="rounded-t-lg bg-paper shadow-sheet">
      <button
        onClick={onToggle}
        className="flex w-full flex-col items-center gap-3xs py-sm text-ink-tertiary"
        aria-expanded={isExpanded}
      >
        <span className="h-[5px] w-9 rounded-full bg-ink-hairline" />
        <Icon name={isExpanded ? 'chevron-down' : 'chevron-up'} size={16} />
      </button>
      {collapsed}
      {isExpanded && <div className="max-h-[60vh] overflow-y-auto">{expanded}</div>}
    </div>
  );
}
