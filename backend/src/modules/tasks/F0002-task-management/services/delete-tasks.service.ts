import { deleteTasksByIds } from '../repositories/tasks.persistence';
import type { TaskRecord } from '@/data/tables.types';

/** Returns how many were deleted, for the reply message. */
export function deleteTasksService(tasks: TaskRecord[]): number {
  return deleteTasksByIds(tasks.map(task => task.id));
}
