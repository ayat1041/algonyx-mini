'use client';

import { useSearchParams } from 'next/navigation';
import { TASKS_DEFAULT_LIMIT } from '../constants/tasks-table.constants';
import type { TasksQueryParams } from '../types/task.model.types';

/**
 * URL-STATE HOOK — search / limit / offset live in the URL, so a refresh or a
 * shared link shows the same page. Never copy them into useState or a context.
 * (Anything using useSearchParams must sit under a <Suspense>.)
 */
export function useTasksQueryParams(): TasksQueryParams {
  const searchParams = useSearchParams();
  return {
    search: searchParams.get('search') ?? '',
    limit: Number(searchParams.get('limit') ?? TASKS_DEFAULT_LIMIT) || TASKS_DEFAULT_LIMIT,
    offset: Number(searchParams.get('offset') ?? 0) || 0,
  };
}
