'use client';

import ErrorMessage from '@/shared/components/ErrorMessage';
import { getErrorMessage } from '@/shared/utils/error-handling';
import TasksPresenter from './TasksPresenter';
import { useTasksQuery } from '../../hooks/useTasksQuery';
import { useTasksQueryParams } from '../../hooks/useTasksQueryParams';
import { TASKS_PAGE } from '../../utils/testids';

/**
 * The page's data owner: URL params → read hook → loading / error / Presenter.
 * A read failure shows inline (no toast on a page load).
 */
export default function TasksPage() {
  const params = useTasksQueryParams();
  const { tasks, pagination, isLoading, error } = useTasksQuery(params);

  return (
    <section className="space-y-4" data-testid={TASKS_PAGE.ROOT}>
      <h1 className="text-2xl font-semibold">Tasks</h1>
      {isLoading ? (
        <p data-testid={TASKS_PAGE.LOADING}>Loading tasks…</p>
      ) : error ? (
        <div data-testid={TASKS_PAGE.ERROR}>
          <ErrorMessage>{getErrorMessage(error)}</ErrorMessage>
        </div>
      ) : (
        <TasksPresenter tasks={tasks} pagination={pagination} />
      )}
    </section>
  );
}
