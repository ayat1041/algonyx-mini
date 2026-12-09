'use client';

import { useSearchParams } from 'next/navigation';
import { SIGNIN_REDIRECT_ERRORS } from '@/shared/constants/messages';
import SignInForm from '../(form)/SignInForm';
import { SIGN_IN_PAGE } from '../../utils/testids';
import { safeCallbackUrl } from '../../utils/helpers';

const REDIRECT_MESSAGES: Record<string, string> = {
  [SIGNIN_REDIRECT_ERRORS.LOGIN_REQUIRED.VALUE]: SIGNIN_REDIRECT_ERRORS.LOGIN_REQUIRED.MESSAGE,
  [SIGNIN_REDIRECT_ERRORS.SESSION_EXPIRED.VALUE]: SIGNIN_REDIRECT_ERRORS.SESSION_EXPIRED.MESSAGE,
};

/**
 * PRESENTER — layout only. Arranges the sections; no fetching, no business logic.
 * Reads the URL (?callbackUrl, ?error) that the middleware put there.
 */
export default function SignInPresenter() {
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get('callbackUrl'));
  const notice = REDIRECT_MESSAGES[searchParams.get('error') ?? ''];

  return (
    <div className="mx-auto max-w-sm space-y-6 py-12" data-testid={SIGN_IN_PAGE.ROOT}>
      <h1 className="text-2xl font-semibold">Sign in</h1>
      {notice && (
        <p className="rounded bg-sky-50 p-3 text-sm text-sky-900" data-testid={SIGN_IN_PAGE.REDIRECT_NOTICE}>
          {notice}
        </p>
      )}
      <SignInForm callbackUrl={callbackUrl} />
      <p className="text-xs text-slate-500">
        Demo: admin@algonyx.test, member@algonyx.test, viewer@algonyx.test — password Password123!
      </p>
    </div>
  );
}
