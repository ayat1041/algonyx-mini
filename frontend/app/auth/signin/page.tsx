import type { Metadata } from 'next';
import SignInPresenter from '@modules/auth/components/pages/SignInPresenter';

export const metadata: Metadata = { title: 'Sign in' };

/**
 * app/ holds ROUTES ONLY: metadata + which module component to show.
 *
 * A SERVER component. Next.js gives every page the URL's query values as the
 * `searchParams` prop (a Promise in Next 15), so no client hook is needed.
 * The middleware sends people here with ?callbackUrl=/tasks&error=login-required.
 * A query value can appear twice in a URL (?error=a&error=b), so keep strings only.
 */
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { callbackUrl, error } = await searchParams;

  return (
    <SignInPresenter
      callbackUrl={typeof callbackUrl === 'string' ? callbackUrl : undefined}
      error={typeof error === 'string' ? error : undefined}
    />
  );
}
