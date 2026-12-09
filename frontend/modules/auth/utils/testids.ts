/** Every data-testid this module renders. Components and E2E tests import these. */
export const SIGN_IN_PAGE = {
  ROOT: 'sign-in-page',
  REDIRECT_NOTICE: 'sign-in-redirect-notice',
} as const;

export const SIGN_IN_FORM = {
  FORM: 'sign-in-form',
  EMAIL_INPUT: 'sign-in-email-input',
  PASSWORD_INPUT: 'sign-in-password-input',
  SUBMIT_BUTTON: 'sign-in-submit-button',
} as const;
