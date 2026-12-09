'use client';

/**
 * SECTION CONTEXT — state that SIBLING components share.
 *
 * The bulk-action bar and the table rows both need "which tasks are
 * selected". They are siblings, so a prop can't carry it — a small context
 * next to the section does.
 *
 * Rules (same as Algonyx):
 *   - it owns selection only. search/page live in the URL, not here.
 *   - it gets data from the read hook with the SAME params as the page, so
 *     React Query serves both from one request.
 *   - which rows can be selected comes from the server's canDelete flag.
 *   - the use...() hook throws outside its provider.
 *
 * Mounted in app/tasks/layout.tsx.
 */
import { createContext, use, useCallback, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { TASKS_QUERY_KEY, useTasksQuery } from '../../hooks/useTasksQuery';
import { useTasksQueryParams } from '../../hooks/useTasksQueryParams';
import type { TasksSectionContextValue, TasksSectionProviderProps } from '../../types/tasks.component.types';

const TasksSectionContext = createContext<TasksSectionContextValue | null>(null);

export function TasksSectionProvider({ children }: TasksSectionProviderProps) {
  const queryClient = useQueryClient();
  const params = useTasksQueryParams();
  const { tasks } = useTasksQuery(params);
  const [picked, setPicked] = useState<string[]>([]);

  const selectableIds = useMemo(() => tasks.filter(task => task.canDelete).map(task => task.id), [tasks]);

  // Only ids still on screen count as selected (e.g. after a page change).
  const selectedIds = useMemo(() => picked.filter(id => selectableIds.includes(id)), [picked, selectableIds]);

  const toggleSelected = useCallback((taskId: string) => {
    setPicked(current => (current.includes(taskId) ? current.filter(id => id !== taskId) : [...current, taskId]));
  }, []);

  const toggleAll = useCallback(() => {
    setPicked(selectedIds.length === selectableIds.length ? [] : selectableIds);
  }, [selectedIds.length, selectableIds]);

  const clearSelection = useCallback(() => setPicked([]), []);

  const refreshTasks = useCallback(
    () => queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] }),
    [queryClient]
  );

  const value = useMemo<TasksSectionContextValue>(
    () => ({ selectedIds, selectableIds, toggleSelected, toggleAll, clearSelection, refreshTasks }),
    [selectedIds, selectableIds, toggleSelected, toggleAll, clearSelection, refreshTasks]
  );

  return <TasksSectionContext.Provider value={value}>{children}</TasksSectionContext.Provider>;
}

export function useTasksSection(): TasksSectionContextValue {
  const context = use(TasksSectionContext);
  if (!context) throw new Error('useTasksSection must be used inside a TasksSectionProvider');
  return context;
}
