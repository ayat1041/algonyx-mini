/**
 * Permissions and roles.
 *
 * A user has ONE role. A role is a list of permissions. Routes never check
 * the role — they check a permission (`hasPermission(PERMISSIONS.TASKS.READ)`).
 * That way a new role is just a new list here, with no route changes.
 *
 * In Algonyx: PERMISSIONS comes from @repo/constants, and roles/permissions
 * are rows in the database (user-management module), not a constant.
 */
export const PERMISSIONS = {
  TASKS: {
    READ: 'tasks:read',
    CREATE: 'tasks:create',
    UPDATE_OWN: 'tasks:update-own',
    DELETE_OWN: 'tasks:delete-own',
  },
  ADMIN: {
    // The "admin" flag: needed for every ADMIN route, and lets the policies
    // act on other people's records.
    ADMINISTRATION_ACCESS: 'admin:access',
    VIEW_USERS: 'admin:view-users',
  },
} as const;

type ValuesOf<T> = T[keyof T];
export type Permission =
  | ValuesOf<typeof PERMISSIONS.TASKS>
  | ValuesOf<typeof PERMISSIONS.ADMIN>;

export const ROLES = {
  ADMIN: 'admin',
  MEMBER: 'member',
  VIEWER: 'viewer',
} as const;

export type RoleName = ValuesOf<typeof ROLES>;

export const ROLE_PERMISSIONS: Record<RoleName, Permission[]> = {
  admin: [
    PERMISSIONS.TASKS.READ,
    PERMISSIONS.TASKS.CREATE,
    PERMISSIONS.TASKS.UPDATE_OWN,
    PERMISSIONS.TASKS.DELETE_OWN,
    PERMISSIONS.ADMIN.ADMINISTRATION_ACCESS,
    PERMISSIONS.ADMIN.VIEW_USERS,
  ],
  member: [
    PERMISSIONS.TASKS.READ,
    PERMISSIONS.TASKS.CREATE,
    PERMISSIONS.TASKS.UPDATE_OWN,
    PERMISSIONS.TASKS.DELETE_OWN,
  ],
  viewer: [PERMISSIONS.TASKS.READ],
};

/**
 * Which frontend pages a permission opens. The session-info endpoint turns
 * the user's permissions into `allowedRoutes`, and the Next.js middleware
 * blocks every page not in that list.
 */
export const FRONTEND_ROUTE_PERMISSIONS: { route: string; permission: Permission }[] = [
  { route: '/tasks', permission: PERMISSIONS.TASKS.READ },
  { route: '/admin/users', permission: PERMISSIONS.ADMIN.VIEW_USERS },
];
