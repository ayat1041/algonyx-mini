/**
 * SERVICE LAYER — validate input, call the API, shape the reply for the UI.
 * No React, no toast.
 */
import { ZodError } from 'zod';
import * as tasksApi from '../api/tasks-api';
import {
  CreateTaskPayloadValidationSchema,
  type CreateTaskPayloadValidationSchemaType,
} from '@/contracts/tasks/F0002-task-management/create-task.types';
import {
  UpdateTaskPayloadValidationSchema,
  type UpdateTaskPayloadValidationSchemaType,
} from '@/contracts/tasks/F0002-task-management/update-task.types';
import {
  DeleteTasksPayloadValidationSchema,
  type DeleteTasksPayloadValidationSchemaType,
} from '@/contracts/tasks/F0002-task-management/delete-tasks.types';
import type { TasksPage, TasksQueryParams } from '../types/task.model.types';

function wrapZodError(error: unknown): never {
  if (error instanceof ZodError) throw new Error(error.issues[0]?.message ?? 'Validation failed');
  throw error;
}

/** Wire → UI: ISO date strings become Date objects. */
export async function getTasks(params: TasksQueryParams): Promise<TasksPage> {
  const { data } = await tasksApi.getTasks(params);
  return {
    tasks: data.tasks.map(row => ({ ...row, createdAt: new Date(row.createdAt) })),
    pagination: data.pagination,
  };
}

export async function createTask(payload: CreateTaskPayloadValidationSchemaType) {
  try {
    return await tasksApi.createTask(CreateTaskPayloadValidationSchema.parse(payload));
  } catch (error) {
    wrapZodError(error);
  }
}

export async function updateTask(taskId: string, payload: UpdateTaskPayloadValidationSchemaType) {
  try {
    return await tasksApi.updateTask(taskId, UpdateTaskPayloadValidationSchema.parse(payload));
  } catch (error) {
    wrapZodError(error);
  }
}

export async function deleteTasks(payload: DeleteTasksPayloadValidationSchemaType) {
  try {
    return await tasksApi.deleteTasks(DeleteTasksPayloadValidationSchema.parse(payload));
  } catch (error) {
    wrapZodError(error);
  }
}
