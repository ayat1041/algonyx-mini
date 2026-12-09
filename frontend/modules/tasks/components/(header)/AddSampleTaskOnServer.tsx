'use client';

import { useState } from 'react';
import { useUserAuth } from '@/context/auth-context';
import { PERMISSIONS } from '@/shared/constants/permissions';
import { handleCreateTaskOnServer } from '../../handlers/tasks.handlers';
import { useTasksSection } from '../(table)/TasksSectionContext';
import { TASKS_HEADER } from '../../utils/testids';

/**
 * DEMO — adds a task through the Next.js server instead of the browser, to
 * show fetchWithCookiesServer sending the session cookie + CSRF header.
 * Compare the two log lines in the API terminal: "from browser" vs
 * "from Next.js server".
 */
export default function AddSampleTaskOnServer() {
  const { can } = useUserAuth();
  const { refreshTasks } = useTasksSection();
  const [isSaving, setIsSaving] = useState(false);

  if (!can(PERMISSIONS.TASKS.CREATE)) return null;

  const onClick = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await handleCreateTaskOnServer(`Added from the Next.js server at ${new Date().toLocaleTimeString()}`);
      await refreshTasks();
    } catch {
      // the handler already showed the toast
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-disabled={isSaving}
      className="rounded border px-3 py-1 text-sm aria-disabled:opacity-50"
      data-testid={TASKS_HEADER.ADD_ON_SERVER_BUTTON}
    >
      Add sample task (via Next.js server)
    </button>
  );
}
