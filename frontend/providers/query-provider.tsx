'use client';

/**
 * Gives the whole app ONE React Query cache. Every useQuery() reads and
 * writes it. Copied from apps/frontend/providers/query-provider.tsx.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import type { QueryProviderProps } from '@/providers/types/query-provider.component.types';

export default function QueryProvider({ children }: QueryProviderProps) {
  // useState so the client is created once, not on every render.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 0, refetchOnWindowFocus: false, retry: false },
        },
      })
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
