/**
 * API LAYER, SERVER side — runs on the Next.js server, never in the browser.
 * Kept apart from tasks-api.ts because that file is imported by client code.
 */
import { fetchWithCookiesServer } from '@/shared/api/fetch-with-cookies-server';
import { createApiErrorFromResponse } from '@/shared/utils/error-handling';
import { TASK_ENDPOINTS } from './api-constants';
import type { EmptyData, SuccessResponse } from '@/contracts/base.types';
import type { CreateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/create-task.types';

/**
 * EXAMPLE — fetchWithCookiesServer doing a WRITE on a PRIVATE route.
 *
 * Token flow for this call (watch it in the API terminal — "from Next.js server"):
 *   The browser sent its cookies to the NEXT.JS server (the Server Action call).
 *   The wrapper reads them with cookies() and re-sends them to the API itself:
 *     mini_session_token → copied into the Cookie header
 *     mini_csrf_token    → copied into the Cookie header AND the x-csrf-token
 *                          header, because POST changes data
 *   The API can't tell the difference — it checks both exactly as for the browser.
 */
export async function createTaskOnServer(
  payload: CreateTaskPayloadValidationSchemaType
): Promise<SuccessResponse<EmptyData>> {
  const response = await fetchWithCookiesServer(TASK_ENDPOINTS.CREATE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}
