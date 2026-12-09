'use client';

import Link from 'next/link';
import { useUserAuth } from '@/context/auth-context';
import { PERMISSIONS } from '@/shared/constants/permissions';

/**
 * App-level component (not part of any module). Reads the global auth
 * context to show the user and only the links they may open.
 */
export default function AppHeader() {
  const { user, isAuthenticated, isLoading, can, logout } = useUserAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-3">
        <Link href="/" className="font-semibold">algonyx-mini</Link>
        {can(PERMISSIONS.TASKS.READ) && <Link href="/tasks">Tasks</Link>}
        {can(PERMISSIONS.ADMIN.VIEW_USERS) && <Link href="/admin/users">Users</Link>}
        <div className="ml-auto flex items-center gap-3 text-sm">
          {isLoading ? null : isAuthenticated && user ? (
            <>
              <span>
                {user.name} <span className="text-slate-500">({user.role})</span>
              </span>
              <button type="button" onClick={logout} className="rounded border px-3 py-1">
                Sign out
              </button>
            </>
          ) : (
            <Link href="/auth/signin" className="rounded border px-3 py-1">Sign in</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
