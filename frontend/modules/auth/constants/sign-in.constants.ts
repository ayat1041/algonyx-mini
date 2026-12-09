/**
 * MODULE CONSTANTS — fixed values only the auth module uses.
 * (Values several modules share live in shared/constants/ instead.)
 */
import { SIGNIN_REDIRECT_ERRORS } from '@/shared/constants/messages';

/**
 * The notice shown above the sign-in form, by the ?error= value that
 * middleware.ts put in the URL. An unknown value shows no notice.
 */
export const SIGN_IN_REDIRECT_NOTICES: Record<string, string> = {
  [SIGNIN_REDIRECT_ERRORS.LOGIN_REQUIRED.VALUE]: SIGNIN_REDIRECT_ERRORS.LOGIN_REQUIRED.MESSAGE,
  [SIGNIN_REDIRECT_ERRORS.SESSION_EXPIRED.VALUE]: SIGNIN_REDIRECT_ERRORS.SESSION_EXPIRED.MESSAGE,
};
