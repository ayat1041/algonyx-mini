/**
 * MODULE CONSTANTS — fixed values only the tasks module uses.
 * (Values several modules share live in shared/constants/ instead.)
 */

/** Rows per page when the URL has no ?limit= */
export const TASKS_DEFAULT_LIMIT = 5;

/**
 * The table's column headers, in order (after the select-all checkbox).
 * Change a label or width here, not in the JSX.
 * `srOnly`: the header text is for screen readers only (nothing shown).
 */
export const TASKS_TABLE_COLUMNS = [
  { key: 'done', label: 'Done', className: 'w-12' },
  { key: 'title', label: 'Title' },
  { key: 'owner', label: 'Owner' },
  { key: 'created', label: 'Created' },
  { key: 'actions', label: 'Actions', srOnly: true },
] as const;
