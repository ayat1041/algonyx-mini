/** Every data-testid this module renders, grouped by screen area. */
export const TASKS_PAGE = {
  ROOT: 'tasks-page',
  LOADING: 'tasks-loading',
  ERROR: 'tasks-error',
} as const;

export const TASKS_HEADER = {
  SEARCH_INPUT: 'tasks-search-input',
  SEARCH_BUTTON: 'tasks-search-button',
  ADD_INPUT: 'tasks-add-input',
  ADD_BUTTON: 'tasks-add-button',
  ADD_ON_SERVER_BUTTON: 'tasks-add-on-server-button',
} as const;

export const TASKS_TABLE = {
  TABLE: 'tasks-table',
  SELECT_ALL: 'tasks-select-all',
  EMPTY: 'tasks-empty',
  BULK_BAR: 'tasks-bulk-bar',
  PREV_PAGE: 'tasks-prev-page',
  NEXT_PAGE: 'tasks-next-page',
} as const;

export const TASK_ROW = {
  ROW_PREFIX: 'task-row',
  SELECT: 'task-row-select',
  DONE_TOGGLE: 'task-row-done-toggle',
  DELETE_BUTTON: 'task-row-delete-button',
  BULK_DELETE_BUTTON: 'tasks-bulk-delete-button',
} as const;
