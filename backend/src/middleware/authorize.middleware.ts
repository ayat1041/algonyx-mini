import type { RequestHandler } from 'express';
import type { Permission } from '@/constants/permissions';
import { ERROR_MESSAGES } from '@/constants/messages';
import { createError } from '@/middleware/error.middleware';

/** What a policy rule gets to decide with. No database access in a policy. */
export interface PolicyContext<T> {
  userId: string;
  permissions: Permission[];
  resource: T;
}

export type PolicyRule<T> = (context: PolicyContext<T>) => boolean;

/**
 * STEP 5 — "may you do THIS to THESE records?"
 *
 * Runs one rule of a policy (see src/policies/) for every record that
 * resolveResources() loaded. One "no" → 403 for the whole request.
 *
 * In Algonyx: apps/backend/src/middleware/authorize.middleware.ts
 */
export const authorize =
  <T, Action extends string>(policy: Record<Action, PolicyRule<T>>, action: Action): RequestHandler =>
  (_req, res, next) => {
    const userId = res.locals.userId!;
    const permissions = res.locals.permissions ?? [];
    const resources = (res.locals.resourceData ?? []) as T[];
    const rule = policy[action];

    const denied = resources.some(resource => !rule({ userId, permissions, resource }));
    if (denied) {
      throw createError.forbidden(ERROR_MESSAGES.PERMISSION_DENIED, `user ${userId} failed policy action "${action}"`);
    }
    next();
  };
