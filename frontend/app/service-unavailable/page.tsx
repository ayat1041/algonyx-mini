import type { Metadata } from 'next';
import { SERVICE_UNAVAILABLE_MESSAGE } from '@/shared/constants/messages';

export const metadata: Metadata = { title: 'Service unavailable' };

/** middleware.ts shows this (under the URL you asked for) when the API is down. Reload to retry. */
export default function ServiceUnavailablePage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Service unavailable</h1>
      <p>{SERVICE_UNAVAILABLE_MESSAGE}</p>
    </div>
  );
}
