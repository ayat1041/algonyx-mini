import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Access denied' };

/** Where middleware.ts sends you when a page is not in your allowedRoutes. */
export default function AccessDeniedPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Access denied</h1>
      <p>Your role cannot open that page.</p>
      <Link href="/tasks" className="underline">Back to tasks</Link>
    </div>
  );
}
