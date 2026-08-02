import { Icon } from './Icon';
import { Button } from './Button';
import { getErrorMessage } from '../../lib/errors';

interface ErrorStateProps {
  /** Whatever `query.error` was — usually the `Error` thrown by src/data/*.ts. */
  error: unknown;
  onRetry: () => void;
}

/**
 * REVIEW.md MAJOR finding: SubscriptionsPage/BudgetPage/TransfersPage used to
 * fall through to the normal empty state whenever a query failed (`?? []`
 * swallowed the error silently), so an offline/expired-session user saw "ยังไม่มี
 * รายการ" and had no way to tell that was a lie. Every page must check
 * `query.isError` BEFORE falling back to empty-state and render this instead.
 */
export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center gap-md px-2xl py-3xl text-center">
      <Icon name="alert" size={52} className="text-danger/60" />
      <p className="font-bold text-danger">{getErrorMessage(error)}</p>
      <Button variant="secondary-pill" onClick={onRetry}>
        ลองใหม่
      </Button>
    </div>
  );
}
