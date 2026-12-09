/** Base URL of the API. Endpoint paths live in each module's api/api-constants.ts. */
export const CLIENT_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';
export const SERVER_API_URL = process.env.API_URL ?? 'http://localhost:8000/api';

/** Must match the backend (backend/src/constants/variables.ts) — see why the mini_ prefix there. */
export const SESSION_COOKIE_NAME = 'mini_session_token';
export const CSRF_COOKIE_NAME = 'mini_csrf_token';
export const CSRF_HEADER_NAME = 'x-csrf-token';
