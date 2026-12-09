/**
 * API LAYER, SERVER side. Uses fetchWithCookiesServer because it runs inside
 * an async Server Component on the Next.js server, not in the browser.
 * The `-server-api` file name keeps it apart from browser api files.
 */
import { fetchWithCookiesServer } from '@/shared/api/fetch-with-cookies-server';
import { createApiErrorFromResponse } from '@/shared/utils/error-handling';
import { ADMIN_USER_ENDPOINTS } from './api-constants';
import type { SuccessResponse } from '@/contracts/base.types';
import type { UserListRow } from '@/contracts/admin/F0003-user-list/list-users.types';

export async function getUsers(): Promise<SuccessResponse<{ users: UserListRow[] }>> {
  const response = await fetchWithCookiesServer(ADMIN_USER_ENDPOINTS.LIST, { method: 'GET' });
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}
