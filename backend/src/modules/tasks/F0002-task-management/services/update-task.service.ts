import { updateTaskDone } from '../repositories/tasks.persistence';
import type { TaskRecord } from '@/data/tables.types';
import type { UpdateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/update-task.types';

/**
 * Gets the task resolveResources() already loaded — it does not load it again.
 */
export function updateTaskService(task: TaskRecord, payload: UpdateTaskPayloadValidationSchemaType): void {
  updateTaskDone(task.id, payload.isDone);
}
