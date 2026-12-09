import { Router } from 'express';
import sessionRoutes from '@/modules/auth/F0001-session/session.routes';
import tasksRoutes from '@/modules/tasks/F0002-task-management/tasks.routes';
import usersRoutes from '@/modules/admin/F0003-user-list/users.routes';

/**
 * Every module's router, mounted under /api/<domain>/v1.
 * In Algonyx: apps/backend/src/routes.ts
 */
export const apiRouter = Router();

apiRouter.use('/auth/v1', sessionRoutes);
apiRouter.use('/tasks/v1', tasksRoutes);
apiRouter.use('/admin/v1', usersRoutes);
