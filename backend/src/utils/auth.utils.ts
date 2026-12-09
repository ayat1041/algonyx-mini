import {
  FRONTEND_ROUTE_PERMISSIONS,
  ROLE_PERMISSIONS,
  type Permission,
} from '@/constants/permissions';
import { findUserById } from '@/domain/users/users.queries';

/** The permissions a user has, from their role. */
export function getPermissions(userId: string): Permission[] {
  const user = findUserById(userId);
  return user ? ROLE_PERMISSIONS[user.role] : [];
}

/** The frontend pages these permissions open. */
export function getAllowedRoutes(permissions: Permission[]): string[] {
  return FRONTEND_ROUTE_PERMISSIONS.filter(({ permission }) =>
    permissions.includes(permission)
  ).map(({ route }) => route);
}
