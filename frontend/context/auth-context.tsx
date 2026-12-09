'use client';

/**
 * GLOBAL CONTEXT — who is signed in, for any component, without props.
 *
 *   const { user, can, logout } = useUserAuth();
 *
 * The context does not fetch by itself: it uses the read hook
 * (useSessionQuery), which uses the service, which uses the API.
 * Contexts consume hooks — they never call fetch or the API.
 *
 * In Algonyx: apps/frontend/context/auth-context.tsx (it keeps the user in
 * Redux; here React Query's cache is enough).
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
