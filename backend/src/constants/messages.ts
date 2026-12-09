/**
 * Every message the API sends. The frontend shows these exactly as they are
 * — it never writes its own "Saved!" text.
 */
export const ERROR_MESSAGES = {
  NOT_SIGNED_IN: 'Please sign in to continue.',
  SESSION_EXPIRED: 'Your session has expired. Please sign in again.',
  PERMISSION_DENIED: 'You do not have permission to do this.',
  CSRF_INVALID: 'Your request could not be checked. Refresh the page and try again.',
  INVALID_CREDENTIALS: 'Email or password is incorrect.',
  TASK_NOT_FOUND: 'Task not found.',
  ROUTE_NOT_FOUND: 'Route not found.',
  INVALID_JSON: 'The request body is not valid JSON.',
  UNEXPECTED: 'Something went wrong. Please try again.',
} as const;

export const SUCCESS_MESSAGES = {
  SIGNED_IN: 'Welcome back!',
  SIGNED_OUT: 'You are signed out.',
  SESSION_FOUND: 'Session found.',
  TASKS_LISTED: 'Tasks loaded.',
  TASK_CREATED: 'Task created.',
  TASK_UPDATED: 'Task updated.',
  TASKS_DELETED: (count: number) =>
    count === 1 ? '1 task deleted.' : `${count} tasks deleted.`,
  USERS_LISTED: 'Users loaded.',
} as const;
