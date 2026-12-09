import type { Metadata } from 'next';
import { Suspense } from 'react';
import UsersPageServer from '@modules/admin/users/components/pages/UsersPageServer';

export const metadata: Metadata = { title: 'Users' };

/**
 * Private, admin only: middleware.ts lets you in only with /admin/users in
 * allowedRoutes. The title stays outside Suspense so it shows while loading.
 */
export default function Page() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Users</h1>
      <Suspense fallback={<p>Loading users…</p>}>
        <UsersPageServer />
      </Suspense>
    </section>
  );
}
