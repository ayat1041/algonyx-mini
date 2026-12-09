import { findUserById } from '@/domain/users/users.queries';
import { taskPolicy } from '@/policies/task.policy';
import { listTasks } from '../repositories/tasks.persistence';
import type { Permission } from '@/constants/permissions';
import type {
  ListTasksData,
  ListTasksQueryValidationSchemaType,
} from '@/contracts/tasks/F0002-task-management/list-tasks.types';

export function listTasksService(
  userId: string,
  permissions: Permission[],
  { search, limit, offset }: ListTasksQueryValidationSchemaType
): ListTasksData {
  const all = listTasks(search);
  const page = all.slice(offset, offset + limit);

  return {
    tasks: page.map(task => {
      const context = { userId, permissions, resource: task };
      return {
        id: task.id,
        title: task.title,
        isDone: task.isDone,
        ownerName: findUserById(task.ownerId)?.name ?? 'Unknown',
        createdAt: task.createdAt.toISOString(),
        // Same rules the PATCH/DELETE routes enforce.
        canUpdate: taskPolicy.update(context),
        canDelete: taskPolicy.delete(context),
      };
    }),
    pagination: { total: all.length, limit, offset },
  };
}
