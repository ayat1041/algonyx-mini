'use client';

/**
 * AUTH CONTEXT — the one place in the browser that answers
 * "who is signed in, and what may they do?"
 *
 * USAGE (any client component under <AuthProvider>):
 *
 *   const { user, isAuthenticated, isLoading, can, logout } = useUserAuth();
 *
 *   user             { id, name, email, role }, or null when signed out
 *   isAuthenticated  true when there is a session
 *   isLoading        true while the session is first fetched — render nothing
 *                    yet, so the header doesn't flash "Sign in"
 *   can(permission)  true if the user has that permission, e.g.
 *                    can(PERMISSIONS.TASKS.CREATE) hides the Add form from the viewer
 *   logout()         signs out properly (see below)
 *
 * WHERE THE DATA COMES FROM
 *   The context does not fetch by itself. It uses the read hook:
 *     useSessionQuery → auth-service → auth-api → GET /auth/v1/session-info
 *   React Query caches the reply under ['session'], so every caller shares
 *   one request. Contexts consume hooks — they never call fetch or the API.
 *
 * WHY A CONTEXT
 *   1. Many components need the same answer (header, Add form, …) — no
 *      passing user/permissions down through every layer as props.
 *   2. The rules are written once: can() and the sign-out steps live here,
 *      not copied into each component.
 *   3. Components don't care where the user is stored. Here it's React
 *      Query's cache; in Algonyx it's Redux. Components call useUserAuth()
 *      either way.
 *
 * WHAT IT IS NOT
 *   - Not security. Hiding a button is for a tidy screen; the backend's
 *     hasPermission / authorize still refuse the request.
 *   - Not the page guard. middleware.ts keeps people off pages, on the
 *     server, before anything renders.
 *   - Not for server components. Contexts only work in client components.
 *
 *   middleware.ts       → may you OPEN this page?        (server, before render)
 *   auth context        → what should this screen SHOW?  (browser, while rendering)
 *   backend middleware  → may you DO this?               (API, every request — the real lock)
 *
 * Mounted once in app/layout.tsx, INSIDE QueryProvider (it uses React Query).
 *
 * In Algonyx: apps/frontend/context/auth-context.tsx
 */
import { createContext, use, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useSessionQuery } from '@modules/auth/hooks/useSessionQuery';
import { handleSignOut } from '@modules/auth/handlers/session.handlers';
import type { Permission } from '@/shared/constants/permissions';
import type { AuthContextValue, AuthProviderProps } from '@/context/types/auth-context.component.types';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { session, isLoading } = useSessionQuery();

  const can = useCallback(
    (permission: Permission) => session?.permissions.includes(permission) ?? false,
    [session]
  );

  /**
   * Sign-out is four steps that must always happen together — written once
   * here so no button can forget one:
   *   1. tell the API (it deletes the session and clears both cookies)
   *   2. empty the React Query cache, so the next user on this browser
   *      never sees this user's tasks
   *   3. go to the sign-in page
   *   4. refresh, so server-rendered parts re-run without the cookies
   */
  const logout = useCallback(async () => {
    try {
      await handleSignOut();
    } catch {
      return; // the handler already showed the error toast
    }
    queryClient.clear(); // forget everything cached for this user
    router.replace('/auth/signin');
    router.refresh();
  }, [queryClient, router]);

  const value = useMemo<AuthContextValue>(
    () => ({ user: session?.user ?? null, isAuthenticated: !!session, isLoading, can, logout }),
    [session, isLoading, can, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Throws when used outside <AuthProvider>, so a missing provider is caught early. */
export function useUserAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useUserAuth must be used within an AuthProvider');
  return context;
}
