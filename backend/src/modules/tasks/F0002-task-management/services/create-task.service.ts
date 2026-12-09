import { insertTask } from '../repositories/tasks.persistence';
import type { CreateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/create-task.types';

export function createTaskService(userId: string, payload: CreateTaskPayloadValidationSchemaType): void {
  insertTask(payload.title, userId);
}
