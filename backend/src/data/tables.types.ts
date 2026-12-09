import type { RoleName } from '@/constants/permissions';

/**
 * The "tables". This project keeps data in memory, so these are plain
 * TypeScript types. Restart the server and the data resets.
 *
 * In Algonyx: Drizzle tables in apps/backend/src/db/schema, with their types
 * in packages/schemas-types/src/tables.
 */
export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: RoleName;
}

export interface TaskRecord {
  id: string;
  title: string;
  isDone: boolean;
  ownerId: string;
  createdAt: Date;
}

export interface SessionRecord {
  token: string;
  userId: string;
  csrfToken: string;
  expiresAt: Date;
}
