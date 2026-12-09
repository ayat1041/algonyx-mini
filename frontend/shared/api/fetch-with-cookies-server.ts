'use server';

/**
 * SERVER fetch wrapper — for code that runs on the NEXT.JS SERVER
 * (async Server Components like UsersPageServer).
 *
 * On the server there is no browser to attach cookies, so we copy the
 * incoming request's cookies (next/headers) into the Cookie header ourselves.
 *
 * Never import this from a 'use client' file. A module whose client code
 * already imports api/<x>-api.ts puts its server reads in a separate
 * api/<x>-server-api.ts file (see modules/admin/users/api/).
 *
 * Examples in this project:
 *   - READ:  modules/admin/users/api/users-server-api.ts → getUsers()
 *            called by: app/admin/users/page.tsx → UsersPageServer → users-service → getUsers()
 *   - WRITE: modules/tasks/api/tasks-server-api.ts → createTaskOnServer()
 *            called by: "Add sample task" button → handler → createTaskAction (Server Action)
 *
 * In Algonyx: @repo/utilities/fetch-with-cookies-server
 */
import { cookies } from 'next/headers';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME, SERVER_API_URL } from '@/shared/constants/api';

/**
 * Usage (only from server code: a Server Component, a Server Action, a *-server-api.ts file):
 *
 *   // READ — no init needed (GET is the default, so no CSRF header)
 *   const response = await fetchWithCookiesServer('/admin/v1/users');
 *
 *   // WRITE
 *   const response = await fetchWithCookiesServer('/tasks/v1/tasks', {   // ← path
 *     method: 'POST',                                                   // ┐
 *     headers: { 'Content-Type': 'application/json' },                  // ├ init
 *     body: JSON.stringify({ title: 'New task' }),                      // ┘
 *   });
 *
 *   // Either way, then:
 *   if (!response.ok) throw await createApiErrorFromResponse(response);
 *   return response.json();
 *
 * What actually goes out for the WRITE:
 *   POST http://localhost:4100/api/tasks/v1/tasks        ← base URL added
 *   Cookie: mini_session_token=…; mini_csrf_token=…      ← copied by the wrapper from cookies()
 *   Content-Type: application/json                       ← from init
 *   x-csrf-token: …                                      ← copied by the wrapper (not a GET)
 *
 * Difference from the browser wrapper: there is no browser here, so the
 * wrapper writes the Cookie header itself instead of credentials: 'include'.
 */
export async function fetchWithCookiesServer(path: string, init: RequestInit = {}): Promise<Response> {
  const cookieStore = await cookies();
  const method = init.method?.toUpperCase() ?? 'GET';
  const needsCsrf = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const csrfToken = cookieStore.get(CSRF_COOKIE_NAME)?.value;

  return fetch(`${SERVER_API_URL}${path}`, {
    ...init,
    headers: {
      Cookie: cookieStore.toString(),
      ...init.headers,
      ...(needsCsrf && csrfToken && { [CSRF_HEADER_NAME]: csrfToken }),
    },
    cache: 'no-store',
  });
}
