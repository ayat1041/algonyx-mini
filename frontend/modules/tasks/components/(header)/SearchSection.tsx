'use client';

import { useRouter } from 'next/navigation';
import { useTasksQueryParams } from '../../hooks/useTasksQueryParams';
import { buildTasksQueryString } from '../../utils/helpers';
import { TASKS_HEADER } from '../../utils/testids';

/** Writes `search` to the URL (and goes back to page 1). It keeps no state of its own. */
export default function SearchSection() {
  const router = useRouter();
  const params = useTasksQueryParams();

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const search = String(new FormData(event.currentTarget).get('search') ?? '').trim();
    router.push(buildTasksQueryString({ ...params, search, offset: 0 }));
  };

  return (
    <form onSubmit={onSubmit} role="search" className="flex gap-2">
      <label htmlFor="task-search" className="sr-only">Search tasks</label>
      {/* key: reset the box when the URL changes (back button, links) */}
      <input
        key={params.search}
        id="task-search"
        name="search"
        defaultValue={params.search}
        placeholder="Search tasks"
        className="rounded border border-slate-300 px-3 py-1.5"
        data-testid={TASKS_HEADER.SEARCH_INPUT}
      />
      <button type="submit" className="rounded border px-3 py-1.5" data-testid={TASKS_HEADER.SEARCH_BUTTON}>
        Search
      </button>
    </form>
  );
}
