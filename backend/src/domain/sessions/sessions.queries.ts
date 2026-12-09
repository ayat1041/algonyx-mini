import { randomBytes } from 'node:crypto';
import { db } from '@/data/db';
import { env } from '@/config/env';
import type { SessionRecord } from '@/data/tables.types';

/** Session reads and writes, used by the auth module and the middleware. */
export function createSession(userId: string): SessionRecord {
  const session: SessionRecord = {
    token: randomBytes(32).toString('hex'),
    userId,
    csrfToken: randomBytes(16).toString('hex'),
    expiresAt: new Date(Date.now() + env.SESSION_TTL_MS),
  };
  db.sessions.set(session.token, session);
  return session;
}

/** The session for a token, or undefined when it is missing or expired. */
export function findValidSession(token: string): SessionRecord | undefined {
  const session = db.sessions.get(token);
  if (!session) return undefined;
  if (session.expiresAt.getTime() < Date.now()) {
    db.sessions.delete(token);
    return undefined;
  }
  return session;
}

export function deleteSession(token: string): void {
  db.sessions.delete(token);
}
