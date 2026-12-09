/**
 * NEXT.JS MIDDLEWARE — runs on the server BEFORE a private page renders.
 *
 *   1. No session cookie?                    → /auth/signin?error=login-required
 *   2. Ask the API "who is this?" (session-info)
 *        API down / 5xx                      → /service-unavailable (cookies kept)
 *        401                                 → /auth/signin?error=session-expired
 *   3. Is this page in the user's allowedRoutes? No → /access-denied
 *   4. Yes → render the page.
 *
 * This only keeps people off pages they can't use. The real security is the
 * backend: every API call checks the session and permissions again.
 *
 * In Algonyx: apps/frontend/middleware.ts
 */
import { NextResponse, type NextRequest } from 'next/server';
import { SERVER_API_URL, SESSION_COOKIE_NAME } from '@/shared/constants/api';
import { SIGNIN_REDIRECT_ERRORS } from '@/shared/constants/messages';
import type { SessionInfoResponseType } from '@/contracts/auth/F0001-session/session-info.types';

function redirectToSignIn(request: NextRequest, error: string) {
  const callbackUrl = encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(new URL(`/auth/signin?callbackUrl=${callbackUrl}&error=${error}`, request.url));
}

function serviceUnavailable(request: NextRequest) {
  return NextResponse.rewrite(new URL('/service-unavailable', request.url), { status: 503 });
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // 1. Cookie check — cheap, no network.
  if (!request.cookies.get(SESSION_COOKIE_NAME)?.value) {
    return redirectToSignIn(request, SIGNIN_REDIRECT_ERRORS.LOGIN_REQUIRED.VALUE);
  }

  // 2. Ask the API "who is this cookie, and what may they open?"
  //
  //    GET /auth/v1/session-info
  //    The backend runs isAuthenticated() on it: it looks up the session from
  //    the mini_session_token cookie, then builds the reply from the user's role.
  //    (backend/src/modules/auth/F0001-session/services/session-info.service.ts)
  //
  //    200 — signed in:
  //    {
  //      "success": true,
  //      "message": "Session found.",
  //      "data": {
  //        "user": { "id": "2eeb…", "name": "Mo Member", "email": "member@algonyx.test", "role": "member" },
  //        "permissions": ["tasks:read", "tasks:create", "tasks:update-own", "tasks:delete-own"],
  //        "allowedRoutes": ["/tasks"]          ← pages this user may open (used in step 3)
  //      }
  //    }
  //
  //    401 — no session, or it expired:
  //    { "success": false, "message": "Your session has expired. Please sign in again." }
  //
  //    Type: SessionInfoResponseType (contracts/auth/F0001-session/session-info.types.ts)
  //
  //    Forward the browser's cookies — this runs on the Next.js server, so
  //    nothing attaches them for us.
  let response: Response;
  let body: SessionInfoResponseType;
  try {
    response = await fetch(`${SERVER_API_URL}/auth/v1/session-info`, {
      headers: { Cookie: request.headers.get('cookie') ?? '' },
      cache: 'no-store',
    });
    body = await response.json();
  } catch {
    return serviceUnavailable(request); // unreachable, or not JSON
  }

  if (response.status >= 500) return serviceUnavailable(request);
  if (!response.ok || !body.success) {
    return redirectToSignIn(request, SIGNIN_REDIRECT_ERRORS.SESSION_EXPIRED.VALUE);
  }

  // 3. Page access by permission.
  //    allowedRoutes comes from the backend: it maps each permission to a page
  //    (tasks:read → /tasks, admin:view-users → /admin/users), so the frontend
  //    never decides by role. A route also opens its sub-pages:
  //    "/tasks" allows "/tasks" and "/tasks/123", but not "/tasks-old".
  const allowed = body.data.allowedRoutes.some(route => path === route || path.startsWith(`${route}/`));
  if (!allowed) {
    return NextResponse.redirect(new URL('/access-denied', request.url));
  }

  return NextResponse.next();
}

/**
 * EVERY private page tree must be listed here. A tree that is missing is
 * served with no check at all.
 */
export const config = {
  matcher: ['/tasks/:path*', '/admin/:path*'],
};
