/**
 * Types only this module uses.
 * Rule: a field's type comes from the contract (or table), never typed by hand.
 */
import type { ListTasksData, TaskListRow } from '@/contracts/tasks/F0002-task-management/list-tasks.types';

/** A task as the UI uses it: like the wire row, but createdAt is a real Date. */
export type Task = Omit<TaskListRow, 'createdAt'> & { createdAt: Date };

export interface TasksPage {
  tasks: Task[];
  pagination: ListTasksData['pagination'];
}

/** search / limit / offset — they live in the URL, not in React state. */
export interface TasksQueryParams {
  search: string;
  limit: number;
  offset: number;
}
