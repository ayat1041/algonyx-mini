'use server';

/**
 * SERVER ACTION — a function the browser can call, that runs on the Next.js
 * server. Next.js turns the call into a POST to the Next.js server, with the
 * browser's cookies attached.
 *
 *   button → handler → THIS ACTION → server service → tasks-server-api → fetchWithCookiesServer → API
 *   (browser)         (Next.js server ──────────────────────────────────────────────────────────)
 *
 * Here only to show fetchWithCookiesServer sending a write. The normal Add
 * form (AddTask.tsx) uses the browser wrapper instead.
 */
import * as tasksServerService from '../services/tasks-server-service';
import { getErrorMessage, getErrorStatus } from '@/shared/utils/error-handling';
import type { CreateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/create-task.types';
import type { TaskActionResult } from '../types/task-action.model.types';

export async function createTaskAction(payload: CreateTaskPayloadValidationSchemaType): Promise<TaskActionResult> {
  try {
    const result = await tasksServerService.createTaskOnServer(payload);
    return { success: true, message: result.message };
  } catch (error) {
    return { success: false, message: getErrorMessage(error), status: getErrorStatus(error) ?? 500 };
  }
}
