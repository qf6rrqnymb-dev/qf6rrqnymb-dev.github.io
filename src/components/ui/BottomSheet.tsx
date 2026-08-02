import type { ReactNode } from 'react';
import { Icon } from './Icon';

/**
 * Stands in for DashboardView's draggable SummarySheetView. Animates
 * expand/collapse with a ~250ms CSS transition; still no drag gesture / snap
 * points (PLAN-v2-fixes.md §4 T-C1, D9 — decided again, not just carried
 * over from PLAN.md Q4). The "isExpanded only renders details" logic from
 * SummarySheetView.swift:84-128 is preserved: content stays mounted while
 * collapsed but is visually hidden and inert (D10).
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
      {/* grid 0fr -> 1fr is the only way to animate to an "auto" height
       * without measuring via JS. min-h-0 + overflow-hidden on the middle
       * div are mandatory: without min-h-0 the grid row can't shrink below
       * its content's intrinsic height (min-height:auto wins) and there is
       * no animation at all (PLAN-v2-fixes.md T-C1, R3). */}
      <div
        className={`grid transition-[grid-template-rows] duration-[250ms] ease-out motion-reduce:transition-none ${
          isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div
          className="min-h-0 overflow-hidden"
          aria-hidden={!isExpanded}
          {...(!isExpanded ? { inert: '' } : {})}
        >
          <div
            className={`max-h-[60vh] overflow-y-auto transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${
              isExpanded ? 'translate-y-0' : 'translate-y-2'
            }`}
          >
            {expanded}
          </div>
        </div>
      </div>
    </div>
  );
}
