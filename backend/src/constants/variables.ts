/**
 * Cookie and header names. The frontend uses the same names.
 *
 * Algonyx uses `session_token` / `csrf_token`. The `mini_` prefix is only so
 * these cookies don't overwrite your real Algonyx sign-in: on localhost,
 * cookies are shared by every port.
 */
export const SESSION_COOKIE_NAME = 'mini_session_token';
export const CSRF_COOKIE_NAME = 'mini_csrf_token';
export const CSRF_HEADER_NAME = 'x-csrf-token';

/**
 * A route is either for normal users or for admins only.
 * In Algonyx: apps/backend/src/constants/variables.ts
 */
export const ROUTE_ACCESS_TYPE = {
  NON_ADMIN: 'non-admin',
  ADMIN: 'admin',
} as const;

export type RouteAccessType =
  (typeof ROUTE_ACCESS_TYPE)[keyof typeof ROUTE_ACCESS_TYPE];
