/**
 * CLIENT fetch wrapper — for code that runs in the BROWSER
 * (React Query hooks, button clicks).
 *
 * What it adds on top of fetch():
 *   1. the API base URL           → callers pass only '/tasks/v1/tasks'
 *   2. credentials: 'include'     → the browser sends our cookies
 *   3. the x-csrf-token header    → for POST/PATCH/PUT/DELETE
 *   4. a friendly 503 error       → when the server cannot be reached
 *
 * It does NOT throw on 4xx/5xx. The api/ function decides what an error
 * response means (createApiErrorFromResponse).
 *
 * Examples in this project:
 *   - called directly, public route:  modules/auth/api/auth-api.ts → signIn()
 *   - called directly, private route: modules/tasks/api/tasks-api.ts → updateTask()
 *   - via the short forms:            modules/tasks/api/tasks-api.ts → api.get / post / delete
 *
 * In Algonyx: @repo/utilities/fetch-with-cookies
 */
import { CLIENT_API_URL, CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '@/shared/constants/api';
import { createServiceUnavailableError, isGatewayErrorPage } from '@/shared/utils/error-handling';

function getCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  for (const cookie of document.cookie.split(';')) {
    const [name, value] = cookie.trim().split('=');
    if (name === CSRF_COOKIE_NAME && value !== undefined) return decodeURIComponent(value);
  }
  return null;
}
/**
 * Usage:
 *
 *   // READ — no init needed (GET is the default, so no CSRF header)
 *   const response = await fetchWithCookies('/tasks/v1/tasks?limit=5');
 *
 *   // WRITE
 *   const response = await fetchWithCookies('/tasks/v1/tasks/123', {   // ← path
 *     method: 'PATCH',                                                // ┐
 *     headers: { 'Content-Type': 'application/json' },                // ├ init
 *     body: JSON.stringify({ isDone: true }),                         // ┘
 *   });
 *
 *   // Either way, then:
 *   if (!response.ok) throw await createApiErrorFromResponse(response);
 *   return response.json();
 *
 * What actually goes out for the WRITE:
 *   PATCH http://localhost:8000/api/tasks/v1/tasks/123   ← base URL added
 *   Cookie: mini_session_token=…; mini_csrf_token=…      ← sent by the browser (credentials: 'include')
 *   Content-Type: application/json                       ← from init
 *   x-csrf-token: …                                      ← added by the wrapper (not a GET)
 *
 * Shorter: api.patch('/tasks/v1/tasks/123', { isDone: true }) builds the same init.
 */
export async function fetchWithCookies(path: string, init: RequestInit = {}): Promise<Response> {
  const method = init.method?.toUpperCase() ?? 'GET';
  const needsCsrf = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const csrfToken = needsCsrf ? getCsrfToken() : null;

  let response: Response;
  try {
    response = await fetch(`${CLIENT_API_URL}${path}`, {
      ...init,
      headers: {
        ...init.headers,
        ...(csrfToken && { [CSRF_HEADER_NAME]: csrfToken }),
      },
      credentials: 'include',
    });
  } catch (error) {
    // A cancelled request is the caller's own doing: pass it on.
    if ((error as { name?: unknown } | null)?.name === 'AbortError') throw error;
    // Anything else: the server could not be reached.
    throw createServiceUnavailableError();
  }

  if (isGatewayErrorPage(response)) throw createServiceUnavailableError();
  return response;
}

const jsonInit = (method: string, body: unknown, init?: RequestInit): RequestInit => ({
  ...init,
  method,
  headers: { 'Content-Type': 'application/json', ...init?.headers },
  body: body === undefined ? undefined : JSON.stringify(body),
});

/** Short forms. api/ files use these. */
export const api = {
  get: (path: string, init?: RequestInit) => fetchWithCookies(path, { ...init, method: 'GET' }),
  post: (path: string, body?: unknown, init?: RequestInit) => fetchWithCookies(path, jsonInit('POST', body, init)),
  patch: (path: string, body?: unknown, init?: RequestInit) => fetchWithCookies(path, jsonInit('PATCH', body, init)),
  delete: (path: string, body?: unknown, init?: RequestInit) => fetchWithCookies(path, jsonInit('DELETE', body, init)),
};
