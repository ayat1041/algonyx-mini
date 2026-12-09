/**
 * The only texts the frontend writes itself: for when the backend could not
 * answer at all. Every other message comes from the backend reply.
 * In Algonyx: @repo/constants
 */
export const SERVICE_UNAVAILABLE_MESSAGE =
  'We cannot reach the server right now. Please try again in a moment.';
export const UNEXPECTED_ERROR_MESSAGE = 'Something went wrong. Please try again.';

/** Why the middleware sent you to the sign-in page (?error=...). */
export const SIGNIN_REDIRECT_ERRORS = {
  LOGIN_REQUIRED: { VALUE: 'login-required', MESSAGE: 'Please sign in to open that page.' },
  SESSION_EXPIRED: { VALUE: 'session-expired', MESSAGE: 'Your session has expired. Please sign in again.' },
} as const;
