import { Router } from 'express';
import { PERMISSIONS } from '@/constants/permissions';
import { isAuthenticated } from '@/middleware/authentication.middleware';
import { hasPermission } from '@/middleware/permission.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { resolveResources } from '@/middleware/resolve-resource.middleware';
import { authorize } from '@/middleware/authorize.middleware';
import { taskPolicy } from '@/policies/task.policy';
import { ListTasksQueryValidationSchema } from '@/contracts/tasks/F0002-task-management/list-tasks.types';
import { CreateTaskPayloadValidationSchema } from '@/contracts/tasks/F0002-task-management/create-task.types';
import { UpdateTaskPayloadValidationSchema } from '@/contracts/tasks/F0002-task-management/update-task.types';
import { DeleteTasksPayloadValidationSchema } from '@/contracts/tasks/F0002-task-management/delete-tasks.types';
import { tasksExist } from './repositories/tasks.persistence';
import { listTasksController } from './controllers/list-tasks.controller';
import { createTaskController } from './controllers/create-task.controller';
import { updateTaskController } from './controllers/update-task.controller';
import { deleteTasksController } from './controllers/delete-tasks.controller';

/**
 * Mounted at /api/tasks/v1.
 *
 * Read every route left to right — the order is always the same:
 *
 *   isAuthenticated → hasPermission → validateRequest → resolveResources → authorize → controller
 *   "who are you?"    "this route?"   "good input?"     "does it exist?"   "THIS record?"
 *
 * Leave out what a route does not need (a list has no single record, so no
 * resolveResources/authorize), but never change the order.
 */
const router = Router();

router.get(
  '/tasks',
  isAuthenticated(),
  hasPermission(PERMISSIONS.TASKS.READ),
  validateRequest(ListTasksQueryValidationSchema, 'query'),
  listTasksController
);

router.post(
  '/tasks',
  isAuthenticated(),
  hasPermission(PERMISSIONS.TASKS.CREATE),
  validateRequest(CreateTaskPayloadValidationSchema),
  createTaskController
);

router.patch(
  '/tasks/:taskId',
  isAuthenticated(),
  hasPermission(PERMISSIONS.TASKS.UPDATE_OWN),
  validateRequest(UpdateTaskPayloadValidationSchema),
  resolveResources(tasksExist, 'taskId'), // id from the URL
  authorize(taskPolicy, 'update'),
  updateTaskController
);

// One task or many: the ids are in the body, so the path has no :taskId.
router.delete(
  '/tasks',
  isAuthenticated(),
  hasPermission(PERMISSIONS.TASKS.DELETE_OWN),
  validateRequest(DeleteTasksPayloadValidationSchema),
  resolveResources(tasksExist, 'taskIds', { source: 'body' }),
  authorize(taskPolicy, 'delete'),
  deleteTasksController
);

export default router;
