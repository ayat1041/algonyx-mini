import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import QueryProvider from '@/providers/query-provider';
import { AuthProvider } from '@/context/auth-context';
import AppHeader from '@/components/AppHeader';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'algonyx-mini', template: '%s | algonyx-mini' },
};

/**
 * Provider order matters: AuthProvider uses React Query, so QueryProvider
 * must wrap it. (Algonyx: QueryProvider > ReduxProvider > AuthProvider.)
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <QueryProvider>
          <AuthProvider>
            <AppHeader />
            <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
          </AuthProvider>
        </QueryProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
