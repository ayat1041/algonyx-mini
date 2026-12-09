'use client';

/**
 * READ HOOK (React Query) — Hook → Service → API.
 * The key holds every param, so a new search/page = a new key = a new fetch.
 * No manual "refetch on filter change" code is needed.
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import * as tasksService from '../services/tasks-service';
import type { TasksQueryParams } from '../types/task.model.types';

/** Exported so changes can refresh the list: invalidateQueries({ queryKey: [TASKS_QUERY_KEY] }) */
export const TASKS_QUERY_KEY = 'tasks';

export function useTasksQuery(params: TasksQueryParams) {
  const query = useQuery({
    queryKey: [TASKS_QUERY_KEY, params.search, params.limit, params.offset],
    queryFn: () => tasksService.getTasks(params),
    placeholderData: keepPreviousData, // keep the old page on screen while the next one loads
  });

  return {
    tasks: query.data?.tasks ?? [],
    pagination: query.data?.pagination ?? { total: 0, limit: params.limit, offset: params.offset },
    isLoading: query.isLoading,
    error: query.error,
  };
}
