'use client';

import { useState } from 'react';
import { handleDeleteTasks } from '../../handlers/tasks.handlers';
import { useTasksSection } from './TasksSectionContext';
import { TASK_ROW } from '../../utils/testids';
import type { DeleteTasksProps } from '../../types/tasks.component.types';

/**
 * ONE ACTION, ONE FILE — used by a row (one id) AND by the bulk bar (many ids).
 * Component → Handler (toast) → Service → API.
 *
 * Algonyx shows a ConfirmDeleteDialog here; window.confirm keeps this small.
 */
export default function DeleteTasks({ taskIds }: DeleteTasksProps) {
  const { clearSelection, refreshTasks } = useTasksSection();
  const [isDeleting, setIsDeleting] = useState(false);
  const isBulk = taskIds.length > 1;

  const onDelete = async () => {
    const question = isBulk ? `Delete ${taskIds.length} tasks?` : 'Delete this task?';
    if (!window.confirm(question)) return;

    setIsDeleting(true);
    try {
      await handleDeleteTasks(taskIds);
      clearSelection();
      await refreshTasks();
    } catch {
      // the handler already showed the toast
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onDelete}
      disabled={isDeleting}
      className="rounded border border-red-300 px-2 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
      data-testid={isBulk ? TASK_ROW.BULK_DELETE_BUTTON : TASK_ROW.DELETE_BUTTON}
    >
      {isBulk ? `Delete ${taskIds.length} selected` : 'Delete'}
    </button>
  );
}
