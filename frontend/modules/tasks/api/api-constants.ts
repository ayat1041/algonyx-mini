/** Endpoint paths only. Pure strings — no logic, no fetch. */
export const TASK_ENDPOINTS = {
  LIST: '/tasks/v1/tasks',
  CREATE: '/tasks/v1/tasks',
  UPDATE: (taskId: string) => `/tasks/v1/tasks/${encodeURIComponent(taskId)}`,
  DELETE: '/tasks/v1/tasks',
} as const;
