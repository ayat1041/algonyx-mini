import { PERMISSIONS } from '@/constants/permissions';
import type { PolicyContext } from '@/middleware/authorize.middleware';
import type { TaskRecord } from '@/data/tables.types';

/**
 * Record-level rules for tasks: an admin may change any task, everyone else
 * only their own.
 *
 * Used in TWO places, so the rule is written once:
 *   1. the routes:        authorize(taskPolicy, 'update')
 *   2. the list service:  canUpdate / canDelete flags on every row
 *
 * In Algonyx: apps/backend/src/policies/
 */
type TaskContext = PolicyContext<TaskRecord>;

const isAdmin = ({ permissions }: TaskContext) =>
  permissions.includes(PERMISSIONS.ADMIN.ADMINISTRATION_ACCESS);

const isOwner = ({ userId, resource }: TaskContext) => resource.ownerId === userId;

export const taskPolicy = {
  update: (context: TaskContext) =>
    isAdmin(context) ||
    (isOwner(context) && context.permissions.includes(PERMISSIONS.TASKS.UPDATE_OWN)),

  delete: (context: TaskContext) =>
    isAdmin(context) ||
    (isOwner(context) && context.permissions.includes(PERMISSIONS.TASKS.DELETE_OWN)),
};
