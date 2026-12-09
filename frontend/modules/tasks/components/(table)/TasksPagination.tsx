'use client';

import { useRouter } from 'next/navigation';
import { useTasksQueryParams } from '../../hooks/useTasksQueryParams';
import { buildTasksQueryString } from '../../utils/helpers';
import { TASKS_TABLE } from '../../utils/testids';
import type { TasksPaginationProps } from '../../types/tasks.component.types';

/** Writes `offset` to the URL. The query key changes, so the list refetches by itself. */
export default function TasksPagination({ pagination }: TasksPaginationProps) {
  const router = useRouter();
  const params = useTasksQueryParams();
  const { total, limit, offset } = pagination;

  const goTo = (nextOffset: number) => router.push(buildTasksQueryString({ ...params, offset: nextOffset }));

  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + limit, total);

  return (
    <div className="flex items-center justify-between pt-3 text-sm">
      <span>
        {from}–{to} of {total}
      </span>
      <div className="space-x-2">
        <button
          type="button"
          onClick={() => goTo(Math.max(0, offset - limit))}
          disabled={offset === 0}
          className="rounded border px-3 py-1 disabled:opacity-40"
          data-testid={TASKS_TABLE.PREV_PAGE}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => goTo(offset + limit)}
          disabled={offset + limit >= total}
          className="rounded border px-3 py-1 disabled:opacity-40"
          data-testid={TASKS_TABLE.NEXT_PAGE}
        >
          Next
        </button>
      </div>
    </div>
  );
}
