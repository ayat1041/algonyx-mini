'use client';

import Link from 'next/link';
import { useUserAuth } from '@/context/auth-context';
import { PERMISSIONS } from '@/shared/constants/permissions';
import { APP_HEADER } from '@/shared/utils/testids';

/**
 * App-level component (not part of any module). Reads the global auth
 * context to show the user and only the links they may open.
 */
export default function AppHeader() {
  const { user, isAuthenticated, isLoading, can, logout } = useUserAuth();

  return (
    <header className="border-b border-slate-200 bg-white" data-testid={APP_HEADER.ROOT}>
      <nav aria-label="Main" className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-3">
        <Link href="/" className="font-semibold" data-testid={APP_HEADER.HOME_LINK}>algonyx-mini</Link>
        {can(PERMISSIONS.TASKS.READ) && <Link href="/tasks" data-testid={APP_HEADER.TASKS_LINK}>Tasks</Link>}
        {can(PERMISSIONS.ADMIN.VIEW_USERS) && <Link href="/admin/users" data-testid={APP_HEADER.USERS_LINK}>Users</Link>}
        <div className="ml-auto flex items-center gap-3 text-sm">
          {isLoading ? null : isAuthenticated && user ? (
            <>
              <span data-testid={APP_HEADER.USER_NAME}>
                {user.name} <span className="text-slate-500">({user.role})</span>
              </span>
              <button type="button" onClick={logout} className="rounded border px-3 py-1" data-testid={APP_HEADER.SIGN_OUT_BUTTON}>
                Sign out
              </button>
            </>
          ) : (
            <Link href="/auth/signin" className="rounded border px-3 py-1" data-testid={APP_HEADER.SIGN_IN_LINK}>Sign in</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
