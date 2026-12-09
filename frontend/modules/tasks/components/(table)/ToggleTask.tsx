'use client';

import { useState } from 'react';
import { handleToggleTask } from '../../handlers/tasks.handlers';
import { useTasksSection } from './TasksSectionContext';
import { TASK_ROW } from '../../utils/testids';
import type { ToggleTaskProps } from '../../types/tasks.component.types';

/** Done / not done. Disabled when the server says canUpdate is false. */
export default function ToggleTask({ task }: ToggleTaskProps) {
  const { refreshTasks } = useTasksSection();
  const [isSaving, setIsSaving] = useState(false);

  const onToggle = async () => {
    setIsSaving(true);
    try {
      await handleToggleTask(task.id, !task.isDone);
      await refreshTasks();
    } catch {
      // the handler already showed the toast
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <input
      type="checkbox"
      checked={task.isDone}
      onChange={onToggle}
      disabled={!task.canUpdate || isSaving}
      aria-label={`Mark "${task.title}" as ${task.isDone ? 'not done' : 'done'}`}
      className="h-4 w-4"
      data-testid={`${TASK_ROW.DONE_TOGGLE}-${task.id}`}
    />
  );
}
