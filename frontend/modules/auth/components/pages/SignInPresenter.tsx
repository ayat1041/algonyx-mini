import { SIGNIN_REDIRECT_ERRORS } from '@/shared/constants/messages';
import SignInForm from '../(form)/SignInForm';
import { SIGN_IN_PAGE } from '../../utils/testids';
import { safeCallbackUrl } from '../../utils/helpers';
import type { SignInPresenterProps } from '../../types/sign-in.component.types';

const REDIRECT_MESSAGES: Record<string, string> = {
  [SIGNIN_REDIRECT_ERRORS.LOGIN_REQUIRED.VALUE]: SIGNIN_REDIRECT_ERRORS.LOGIN_REQUIRED.MESSAGE,
  [SIGNIN_REDIRECT_ERRORS.SESSION_EXPIRED.VALUE]: SIGNIN_REDIRECT_ERRORS.SESSION_EXPIRED.MESSAGE,
};

/**
 * PRESENTER — layout only. A SERVER component: nothing here needs the browser,
 * so none of it is sent as JavaScript. Only SignInForm (typing, submitting)
 * is a client component.
 *
 * Gets the URL values as props from page.tsx — it doesn't read the URL itself.
 */
export default function SignInPresenter({ callbackUrl, error }: SignInPresenterProps) {
  const safeCallback = safeCallbackUrl(callbackUrl ?? null);
  const notice = REDIRECT_MESSAGES[error ?? ''];

  return (
    <div className="mx-auto max-w-sm space-y-6 py-12" data-testid={SIGN_IN_PAGE.ROOT}>
      <h1 className="text-2xl font-semibold">Sign in</h1>
      {notice && (
        <p className="rounded bg-sky-50 p-3 text-sm text-sky-900" data-testid={SIGN_IN_PAGE.REDIRECT_NOTICE}>
          {notice}
        </p>
      )}
      <SignInForm callbackUrl={safeCallback} />
      <p className="text-xs text-slate-500">
        Demo: admin@algonyx.test, member@algonyx.test, viewer@algonyx.test — password Password123!
      </p>
    </div>
  );
}
