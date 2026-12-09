import type { Metadata } from 'next';
import { Suspense } from 'react';
import SignInPresenter from '@modules/auth/components/pages/SignInPresenter';

export const metadata: Metadata = { title: 'Sign in' };

/**
 * app/ holds ROUTES ONLY: metadata + which module component to show.
 * All real code lives in modules/. Suspense: SignInPresenter reads the URL.
 */
export default function SignInPage() {
  return (
    <Suspense>
      <SignInPresenter />
    </Suspense>
  );
}
