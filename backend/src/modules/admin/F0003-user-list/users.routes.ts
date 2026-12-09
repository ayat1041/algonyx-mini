import { Router } from 'express';
import { PERMISSIONS } from '@/constants/permissions';
import { ROUTE_ACCESS_TYPE } from '@/constants/variables';
import { isAuthenticated } from '@/middleware/authentication.middleware';
import { hasPermission } from '@/middleware/permission.middleware';
import { listUsersController } from './controllers/list-users.controller';

/** Mounted at /api/admin/v1. ROUTE_ACCESS_TYPE.ADMIN = admins only. */
const router = Router();

router.get(
  '/users',
  isAuthenticated(),
  hasPermission(PERMISSIONS.ADMIN.VIEW_USERS, ROUTE_ACCESS_TYPE.ADMIN),
  listUsersController
);

export default router;
