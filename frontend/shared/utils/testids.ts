/**
 * data-testid values for APP-LEVEL components (components/, not a module).
 * Each module keeps its own in modules/<module>/utils/testids.ts.
 */
export const APP_HEADER = {
  ROOT: 'app-header',
  HOME_LINK: 'app-header-home-link',
  TASKS_LINK: 'app-header-tasks-link',
  USERS_LINK: 'app-header-users-link',
  USER_NAME: 'app-header-user-name',
  SIGN_OUT_BUTTON: 'app-header-sign-out-button',
  SIGN_IN_LINK: 'app-header-sign-in-link',
} as const;
