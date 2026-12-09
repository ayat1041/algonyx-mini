/**
 * Copy of the backend's permission names (backend/src/constants/permissions.ts).
 * In Algonyx: PERMISSIONS from @repo/constants — one copy for both apps.
 *
 * The frontend uses these ONLY to hide buttons/links the user cannot use.
 * That is for a tidy UI, not for security: the backend checks every request.
 */
export const PERMISSIONS = {
  TASKS: {
    READ: 'tasks:read',
    CREATE: 'tasks:create',
    UPDATE_OWN: 'tasks:update-own',
    DELETE_OWN: 'tasks:delete-own',
  },
  ADMIN: {
    ADMINISTRATION_ACCESS: 'admin:access',
    VIEW_USERS: 'admin:view-users',
  },
} as const;

type ValuesOf<T> = T[keyof T];
export type Permission =
  | ValuesOf<typeof PERMISSIONS.TASKS>
  | ValuesOf<typeof PERMISSIONS.ADMIN>;

export type RoleName = 'admin' | 'member' | 'viewer';
