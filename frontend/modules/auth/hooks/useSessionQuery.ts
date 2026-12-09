'use client';

/**
 * READ HOOK — reads go Hook → Service → API (no handler, no toast:
 * a page load must never pop a toast; show errors inline instead).
 *
 * Two components calling this hook share ONE request — React Query caches
 * by the key. That is how the header and the auth context both get the
 * session without passing props around.
 */
import { useQuery } from '@tanstack/react-query';
import * as authService from '../services/auth-service';

/** Exported so others can refresh it: queryClient.invalidateQueries({ queryKey: [SESSION_QUERY_KEY] }) */
export const SESSION_QUERY_KEY = 'session';

export function useSessionQuery() {
  const query = useQuery({
    queryKey: [SESSION_QUERY_KEY],
    queryFn: authService.getSessionInfo,
    staleTime: 60_000,
  });

  return {
    session: query.data ?? null,
    isLoading: query.isLoading,
  };
}
