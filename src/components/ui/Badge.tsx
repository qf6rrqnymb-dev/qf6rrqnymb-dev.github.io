/** audit §7.3 — tag badge (caption2, accent/wash bg, capsule, H6/V2). */
export function Badge({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-accent/12 px-xs py-3xs text-xs text-ink-secondary">{children}</span>
  );
}
