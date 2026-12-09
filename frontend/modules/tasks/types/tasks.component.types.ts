import type { ReactNode } from 'react';
import type { Task, TasksPage } from './task.model.types';

export type TasksPresenterProps = TasksPage;

export type TableSectionProps = TasksPage;

export interface TaskRowProps {
  task: Task;
}

export interface ToggleTaskProps {
  task: Task;
}

/** Same component for one row and for the bulk bar — only the id list differs. */
export interface DeleteTasksProps {
  taskIds: string[];
}

export interface TasksPaginationProps {
  pagination: TasksPage['pagination'];
}

export interface TasksSectionProviderProps {
  children: ReactNode;
}

export interface TasksSectionContextValue {
  selectedIds: string[];
  /** ids on this page the user may delete (from the server's canDelete flag) */
  selectableIds: string[];
  toggleSelected: (taskId: string) => void;
  toggleAll: () => void;
  clearSelection: () => void;
  /** Fetch the list again after a change. */
  refreshTasks: () => Promise<void>;
}
