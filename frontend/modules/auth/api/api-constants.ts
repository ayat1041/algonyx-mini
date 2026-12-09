/** Endpoint paths only — the fetch wrapper adds the base URL. No logic here. */
export const AUTH_ENDPOINTS = {
  SIGN_IN: '/auth/v1/sign-in',
  SIGN_OUT: '/auth/v1/sign-out',
  SESSION_INFO: '/auth/v1/session-info',
} as const;
