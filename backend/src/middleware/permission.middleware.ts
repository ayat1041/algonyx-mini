import type { RequestHandler } from 'express';
import { PERMISSIONS, type Permission } from '@/constants/permissions';
import { ROUTE_ACCESS_TYPE, type RouteAccessType } from '@/constants/variables';
import { ERROR_MESSAGES } from '@/constants/messages';
import { getPermissions } from '@/utils/auth.utils';
import { createError } from '@/middleware/error.middleware';

/**
 * STEP 2 — "may you use this ROUTE at all?"
 *
 * A role-level gate. It does not look at any record: a member has
 * TASKS.DELETE_OWN, so they pass here for DELETE /tasks — whether the tasks
 * are really THEIRS is checked later by authorize() (step 4).
 *
 * ADMIN routes also need ADMIN.ADMINISTRATION_ACCESS.
 *
 * In Algonyx: apps/backend/src/middleware/permission.middleware.ts
 * (it also takes an "advanced" permission and public-access rules).
 */
export const hasPermission =
  (
    permission: Permission,
    routeAccessType: RouteAccessType = ROUTE_ACCESS_TYPE.NON_ADMIN
  ): RequestHandler =>
  (_req, res, next) => {
    const userId = res.locals.userId;
    if (!userId) {
      // isAuthenticated() was left out of the route. A bug, not a user error.
      throw createError.unauthorized(ERROR_MESSAGES.NOT_SIGNED_IN, 'hasPermission ran before isAuthenticated');
    }

    const permissions = getPermissions(userId);

    if (
      routeAccessType === ROUTE_ACCESS_TYPE.ADMIN &&
      !permissions.includes(PERMISSIONS.ADMIN.ADMINISTRATION_ACCESS)
    ) {
      throw createError.forbidden(ERROR_MESSAGES.PERMISSION_DENIED, `user ${userId} on an admin route without admin access`);
    }

    if (!permissions.includes(permission)) {
      throw createError.forbidden(ERROR_MESSAGES.PERMISSION_DENIED, `user ${userId} lacks ${permission}`);
    }

    res.locals.permissions = permissions;
    next();
  };
