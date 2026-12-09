/** Pure helpers. No React, no imports from other layers. */
import type { TasksQueryParams } from '../types/task.model.types';

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Build "?search=...&limit=...&offset=..." for router.push. */
export function buildTasksQueryString({ search, limit, offset }: TasksQueryParams): string {
  const query = new URLSearchParams();
  if (search) query.set('search', search);
  query.set('limit', String(limit));
  query.set('offset', String(offset));
  return `?${query}`;
}
