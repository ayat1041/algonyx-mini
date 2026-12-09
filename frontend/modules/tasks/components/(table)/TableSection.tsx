'use client';

import TaskRow from './TaskRow';
import EmptyTasks from './EmptyTasks';
import TasksPagination from './TasksPagination';
import { useTasksSection } from './TasksSectionContext';
import { TASKS_TABLE } from '../../utils/testids';
import { TASKS_TABLE_COLUMNS } from '../../constants/tasks-table.constants';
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
            {TASKS_TABLE_COLUMNS.map(column => (
              <th key={column.key} className={`p-2 ${'className' in column ? column.className : ''}`}>
                {'srOnly' in column ? <span className="sr-only">{column.label}</span> : column.label}
              </th>
            ))}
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
