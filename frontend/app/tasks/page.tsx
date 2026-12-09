import type { Metadata } from 'next';
import TasksPage from '@modules/tasks/components/pages/TasksPage';

export const metadata: Metadata = { title: 'Tasks' };

/** Private: listed in middleware.ts matcher, needs /tasks in allowedRoutes. */
export default function Page() {
  return <TasksPage />;
}
