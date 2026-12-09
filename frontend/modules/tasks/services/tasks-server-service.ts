/**
 * SERVICE LAYER, SERVER side — same job as tasks-service.ts (check input,
 * call the API), but it calls the server API file.
 */
import { ZodError } from 'zod';
import * as tasksServerApi from '../api/tasks-server-api';
import {
  CreateTaskPayloadValidationSchema,
  type CreateTaskPayloadValidationSchemaType,
} from '@/contracts/tasks/F0002-task-management/create-task.types';

export async function createTaskOnServer(payload: CreateTaskPayloadValidationSchemaType) {
  try {
    return await tasksServerApi.createTaskOnServer(CreateTaskPayloadValidationSchema.parse(payload));
  } catch (error) {
    if (error instanceof ZodError) throw new Error(error.issues[0]?.message ?? 'Validation failed');
    throw error;
  }
}
