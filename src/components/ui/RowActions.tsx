import { Icon } from './Icon';

/**
 * PLAN.md Q4 — v1 has no swipe gesture, so every row that used to have
 * `.swipeActions(edge: .trailing)` (edit + delete) gets explicit buttons instead.
 */
interface RowActionsProps {
  onEdit?: () => void;
  onDelete: () => void;
}

export function RowActions({ onEdit, onDelete }: RowActionsProps) {
  return (
    <div className="flex items-center gap-sm">
      {onEdit && (
        <button onClick={onEdit} aria-label="แก้ไข" className="text-accent">
          <Icon name="pencil" size={18} />
        </button>
      )}
      <button onClick={onDelete} aria-label="ลบ" className="text-danger">
        <Icon name="trash" size={18} />
      </button>
    </div>
  );
}
