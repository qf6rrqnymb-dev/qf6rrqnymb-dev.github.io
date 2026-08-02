/**
 * design-system-audit.md §9 item 1/10 consolidation: ONE capsule progress bar,
 * height 8, track `ink @ 0.12` — replaces the iOS app's two competing styles
 * (RoundedRectangle(3) h6 vs Capsule h8).
 */
const FILL_CLASS = {
  accent: 'bg-accent',
  danger: 'bg-danger',
} as const;

interface ProgressBarProps {
  /** 0..1 — component clamps defensively. */
  fraction: number;
  color: keyof typeof FILL_CLASS;
}

export function ProgressBar({ fraction, color }: ProgressBarProps) {
  const clamped = Math.min(Math.max(fraction, 0), 1);
  return (
    <div className="h-sm w-full overflow-hidden rounded-full bg-ink/12">
      <div
        className={`h-full rounded-full ${FILL_CLASS[color]} transition-[width] duration-300 ease-in-out`}
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  );
}
