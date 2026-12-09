import { ERROR_MESSAGES } from '@/constants/messages';
import { findUserById } from '@/domain/users/users.queries';
import { createError } from '@/middleware/error.middleware';
import { getAllowedRoutes, getPermissions } from '@/utils/auth.utils';
import type { SessionInfoData } from '@/contracts/auth/F0001-session/session-info.types';

export function sessionInfoService(userId: string): SessionInfoData {
  const user = findUserById(userId);
  if (!user) throw createError.unauthorized(ERROR_MESSAGES.SESSION_EXPIRED);

  const permissions = getPermissions(user.id);
  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    permissions,
    allowedRoutes: getAllowedRoutes(permissions),
  };
}
