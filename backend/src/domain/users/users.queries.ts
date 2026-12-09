import { db } from '@/data/db';
import type { UserRecord } from '@/data/tables.types';

/**
 * User reads used by more than one module (auth, tasks, admin).
 * A query used by ONE module lives in that module's `repositories/` instead.
 *
 * In Algonyx: apps/backend/src/domain/<area>/<area>.queries.ts
 */
export function findUserById(id: string): UserRecord | undefined {
  return db.users.find(user => user.id === id);
}

export function findUserByEmail(email: string): UserRecord | undefined {
  const wanted = email.trim().toLowerCase();
  return db.users.find(user => user.email === wanted);
}

export function listUsers(): UserRecord[] {
  return [...db.users];
}
