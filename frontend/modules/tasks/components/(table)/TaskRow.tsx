'use client';

import DeleteTasks from './DeleteTasks';
import ToggleTask from './ToggleTask';
import { useTasksSection } from './TasksSectionContext';
import { formatDate } from '../../utils/helpers';
import { TASK_ROW } from '../../utils/testids';
import type { TaskRowProps } from '../../types/tasks.component.types';

/** One row. Buttons show or hide from the server's canUpdate / canDelete flags. */
export default function TaskRow({ task }: TaskRowProps) {
  const { selectedIds, toggleSelected } = useTasksSection();

  return (
    <tr className="border-t border-slate-200" data-testid={`${TASK_ROW.ROW_PREFIX}-${task.id}`}>
      <td className="p-2">
        {task.canDelete && (
          <input
            type="checkbox"
            checked={selectedIds.includes(task.id)}
            onChange={() => toggleSelected(task.id)}
            aria-label={`Select "${task.title}"`}
            className="h-4 w-4"
            data-testid={`${TASK_ROW.SELECT}-${task.id}`}
          />
        )}
      </td>
      <td className="p-2">
        <ToggleTask task={task} />
      </td>
      <td className={`p-2 ${task.isDone ? 'text-slate-400 line-through' : ''}`}>{task.title}</td>
      <td className="p-2 text-sm text-slate-600">{task.ownerName}</td>
      <td className="p-2 text-sm text-slate-600">{formatDate(task.createdAt)}</td>
      <td className="p-2 text-right">{task.canDelete && <DeleteTasks taskIds={[task.id]} />}</td>
    </tr>
  );
}
