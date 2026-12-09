'use client';

import TaskRow from './TaskRow';
import EmptyTasks from './EmptyTasks';
import TasksPagination from './TasksPagination';
import { useTasksSection } from './TasksSectionContext';
import { TASKS_TABLE } from '../../utils/testids';
import type { TableSectionProps } from '../../types/tasks.component.types';

export default function TableSection({ tasks, pagination }: TableSectionProps) {
  const { selectedIds, selectableIds, toggleAll } = useTasksSection();

  if (tasks.length === 0) return <EmptyTasks />;

  const allSelected = selectableIds.length > 0 && selectedIds.length === selectableIds.length;

  return (
    <div>
      <table className="w-full text-left" data-testid={TASKS_TABLE.TABLE}>
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            <th className="w-8 p-2">
              {selectableIds.length > 0 && (
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all tasks you can delete"
                  className="h-4 w-4"
                  data-testid={TASKS_TABLE.SELECT_ALL}
                />
              )}
            </th>
            <th className="w-12 p-2">Done</th>
            <th className="p-2">Title</th>
            <th className="p-2">Owner</th>
            <th className="p-2">Created</th>
            <th className="p-2">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => (
            <TaskRow key={task.id} task={task} />
          ))}
        </tbody>
      </table>
      <TasksPagination pagination={pagination} />
    </div>
  );
}
