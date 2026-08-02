import type { ReactNode } from 'react';
import type { RingColor } from '../../domain/budget';

/**
 * Ports RingView.swift:11-24: track at 15% opacity, trimmed arc from 0 to the
 * clamped percent, rotated so it starts at 12 o'clock and fills clockwise,
 * round line caps, 0.4s ease-in-out transition on the fill amount.
 *
 * The class-name maps below exist so every Tailwind class is a literal string
 * somewhere in this file — Tailwind's JIT scanner can't see through
 * `` `stroke-${color}` `` template interpolation, only literal class names in
 * source text (this is a real gotcha, not stylistic preference).
 */
const STROKE_CLASS: Record<RingColor, string> = {
  accent: 'stroke-accent',
  danger: 'stroke-danger',
  warning: 'stroke-warning',
  ink: 'stroke-ink',
};
const TRACK_CLASS: Record<RingColor, string> = {
  accent: 'stroke-accent/15',
  danger: 'stroke-danger/15',
  warning: 'stroke-warning/15',
  ink: 'stroke-ink/15',
};

interface RingProps {
  /** 0..1, unclamped input — the component clamps (BudgetView passes percent already clamped, but Ring is defensive on its own). */
  percent: number;
  color: RingColor;
  size?: number;
  strokeWidth?: number;
  children?: ReactNode;
}

export function Ring({ percent, color, size = 130, strokeWidth = 12, children }: RingProps) {
  const clamped = Math.min(Math.max(percent, 0), 1);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          className={TRACK_CLASS[color]}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={`${STROKE_CLASS[color]} transition-[stroke-dashoffset] duration-[400ms] ease-in-out`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
