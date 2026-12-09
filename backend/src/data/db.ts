import { randomUUID } from 'node:crypto';
import { hashPassword } from '@/utils/password.utils';
import type { SessionRecord, TaskRecord, UserRecord } from '@/data/tables.types';

/**
 * The in-memory "database", with demo data.
 * Only files in `domain/` and `repositories/` may touch it.
 *
 * Demo accounts (password for all: Password123!)
 *   admin@algonyx.test   — admin  (everything, plus the Users page)
 *   member@algonyx.test  — member (read, create, edit/delete OWN tasks)
 *   viewer@algonyx.test  — viewer (read only)
 */
const DEMO_PASSWORD = 'Password123!';

const users: UserRecord[] = [
  { id: randomUUID(), name: 'Ada Admin', email: 'admin@algonyx.test', passwordHash: hashPassword(DEMO_PASSWORD), role: 'admin' },
  { id: randomUUID(), name: 'Mo Member', email: 'member@algonyx.test', passwordHash: hashPassword(DEMO_PASSWORD), role: 'member' },
  { id: randomUUID(), name: 'Vi Viewer', email: 'viewer@algonyx.test', passwordHash: hashPassword(DEMO_PASSWORD), role: 'viewer' },
];

const [admin, member] = users;

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const tasks: TaskRecord[] = [
  { id: randomUUID(), title: 'Read the algonyx-mini README', isDone: true, ownerId: admin!.id, createdAt: daysAgo(6) },
  { id: randomUUID(), title: 'Trace a request from button to database', isDone: false, ownerId: admin!.id, createdAt: daysAgo(5) },
  { id: randomUUID(), title: 'Add a "priority" field to tasks', isDone: false, ownerId: member!.id, createdAt: daysAgo(4) },
  { id: randomUUID(), title: 'Find where the toast message comes from', isDone: false, ownerId: member!.id, createdAt: daysAgo(3) },
  { id: randomUUID(), title: 'Sign in as the viewer and try to delete', isDone: false, ownerId: member!.id, createdAt: daysAgo(2) },
];

export const db = {
  users,
  tasks,
  sessions: new Map<string, SessionRecord>(),
};
