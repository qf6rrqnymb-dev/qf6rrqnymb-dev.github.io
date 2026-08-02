interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

/**
 * REVIEW.md MAJOR finding: row-level mutations (e.g. deleting a subscription/
 * budget entry/transfer straight from its row) have no modal to keep open on
 * failure — before this, a failed delete just silently did nothing and the
 * row stayed put with zero feedback. This is a dismissible top banner for
 * exactly that case; form modals show `submitError` inline instead (see
 * ErrorText usage in each *Form.tsx).
 */
export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-[60] mx-auto flex max-w-lg items-center justify-between gap-md bg-danger px-2xl py-md text-paper shadow-sheet"
    >
      <p className="text-sm font-bold">{message}</p>
      <button onClick={onDismiss} className="shrink-0 text-sm underline">
        ปิด
      </button>
    </div>
  );
}
