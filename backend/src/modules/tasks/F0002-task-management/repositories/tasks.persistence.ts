import { randomUUID } from 'node:crypto';
import { db } from '@/data/db';
import { ERROR_MESSAGES } from '@/constants/messages';
import { createError } from '@/middleware/error.middleware';
import type { TaskRecord } from '@/data/tables.types';

/**
 * Task data access, used only by this module. The only file here that
 * touches `db`. Services call these functions; they never touch `db` directly.
 *
 * In Algonyx: Drizzle queries in <feature>/repositories/<x>.persistence.ts
 */

/** Newest first, optionally filtered by title. */
export function listTasks(search: string): TaskRecord[] {
  const wanted = search.toLowerCase();
  return db.tasks
    .filter(task => !wanted || task.title.toLowerCase().includes(wanted))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function insertTask(title: string, ownerId: string): TaskRecord {
  const task: TaskRecord = { id: randomUUID(), title, isDone: false, ownerId, createdAt: new Date() };
  db.tasks.push(task);
  return task;
}

export function updateTaskDone(taskId: string, isDone: boolean): void {
  const task = db.tasks.find(t => t.id === taskId);
  if (task) task.isDone = isDone;
}

export function deleteTasksByIds(taskIds: string[]): number {
  const before = db.tasks.length;
  db.tasks = db.tasks.filter(task => !taskIds.includes(task.id));
  return before - db.tasks.length;
}

/**
 * The loader for resolveResources(): all the tasks, or a 404.
 */
export function tasksExist(taskIds: string[]): TaskRecord[] {
  const found = db.tasks.filter(task => taskIds.includes(task.id));
  if (found.length !== new Set(taskIds).size) {
    throw createError.notFound(ERROR_MESSAGES.TASK_NOT_FOUND, `missing one of ${taskIds.join(', ')}`);
  }
  return found;
}
