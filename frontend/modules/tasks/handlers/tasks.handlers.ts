/**
 * HANDLER LAYER — the toast boundary. Components call these for every change.
 * Toast text is ALWAYS the backend's `message`; we never write our own.
 */
import { toast } from 'sonner';
import * as tasksService from '../services/tasks-service';
import { handleErrorToast } from '@/shared/utils/error-handlers';
import type { CreateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/create-task.types';

/**
 * Create a task.
 * No error toast: the Add-task form shows the error under the input.
 */
export const handleCreateTask = async (payload: CreateTaskPayloadValidationSchemaType) => {
  const result = await tasksService.createTask(payload);
  if (result) toast.success(result.message);
  return result;
};

/** Mark done / not done. A checkbox in a row — nothing shows its error, so toast. */
export const handleToggleTask = async (taskId: string, isDone: boolean) => {
  try {
    const result = await tasksService.updateTask(taskId, { isDone });
    if (result) toast.success(result.message);
    return result;
  } catch (error) {
    handleErrorToast(error);
    throw error;
  }
};

/** Delete one or many. The message ("2 tasks deleted.") comes from the backend. */
export const handleDeleteTasks = async (taskIds: string[]) => {
  try {
    const result = await tasksService.deleteTasks({ taskIds });
    if (result) toast.success(result.message);
    return result;
  } catch (error) {
    handleErrorToast(error);
    throw error;
  }
};

