/**
 * API LAYER — one function per endpoint. Fetch, throw on error, return the reply.
 * Uses the CLIENT wrapper (`api`), because these run in the browser.
 */
import { api, fetchWithCookies } from '@/shared/api/fetch-with-cookies';
import { createApiErrorFromResponse } from '@/shared/utils/error-handling';
import { TASK_ENDPOINTS } from './api-constants';
import type { EmptyData, SuccessResponse } from '@/contracts/base.types';
import type { ListTasksData } from '@/contracts/tasks/F0002-task-management/list-tasks.types';
import type { CreateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/create-task.types';
import type { UpdateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/update-task.types';
import type { DeleteTasksPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/delete-tasks.types';
import type { TasksQueryParams } from '../types/task.model.types';

export async function getTasks({ search, limit, offset }: TasksQueryParams): Promise<SuccessResponse<ListTasksData>> {
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (search) query.set('search', search);

  const response = await api.get(`${TASK_ENDPOINTS.LIST}?${query}`);
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}

export async function createTask(payload: CreateTaskPayloadValidationSchemaType): Promise<SuccessResponse<EmptyData>> {
  const response = await api.post(TASK_ENDPOINTS.CREATE, payload);
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}

export async function updateTask(
  taskId: string,
  payload: UpdateTaskPayloadValidationSchemaType
): Promise<SuccessResponse<EmptyData>> {
  /**
   * EXAMPLE — fetchWithCookies called directly on a PRIVATE route.
   * (Same as api.patch(TASK_ENDPOINTS.UPDATE(taskId), payload).)
   *
   * Token flow for this call (watch it in the API terminal):
   *   mini_session_token → sent by the BROWSER itself (credentials: 'include').
   *                        httpOnly, so this code can't read it — and never does.
   *   mini_csrf_token    → read from document.cookie by the wrapper and copied
   *                        into the x-csrf-token header, because PATCH changes data.
   *   The API then checks: header === the session's CSRF value? → else 403.
   */
  const response = await fetchWithCookies(TASK_ENDPOINTS.UPDATE(taskId), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}

export async function deleteTasks(payload: DeleteTasksPayloadValidationSchemaType): Promise<SuccessResponse<EmptyData>> {
  const response = await api.delete(TASK_ENDPOINTS.DELETE, payload);
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}
