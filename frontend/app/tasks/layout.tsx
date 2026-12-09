import { Suspense, type ReactNode } from 'react';
import { TasksSectionProvider } from '@modules/tasks/components/(table)/TasksSectionContext';

/**
 * The section context is mounted for the whole /tasks route.
 * It reads the URL, so it needs its own Suspense here — a Suspense inside
 * page.tsx can't cover its own layout.
 */
export default function TasksLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <TasksSectionProvider>{children}</TasksSectionProvider>
    </Suspense>
  );
}
