import type { RequestHandler } from 'express';
import { SESSION_COOKIE_NAME } from '@/constants/variables';
import { ERROR_MESSAGES } from '@/constants/messages';
import { findValidSession } from '@/domain/sessions/sessions.queries';
import { createError } from '@/middleware/error.middleware';

/**
 * STEP 1 of every private route — "who are you?"
 *
 * Reads the session cookie, finds the session, and puts the user id in
 * res.locals.userId. No valid session → 401.
 *
 * In Algonyx: apps/backend/src/middleware/authentication.middleware.ts
 * (it also rotates the session token now and then — skipped here).
 */
export const isAuthenticated = (): RequestHandler => (req, res, next) => {
  const token: string | undefined = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token) {
    throw createError.unauthorized(ERROR_MESSAGES.NOT_SIGNED_IN);
  }

  const session = findValidSession(token);
  if (!session) {
    throw createError.unauthorized(ERROR_MESSAGES.SESSION_EXPIRED);
  }

  res.locals.userId = session.userId;
  res.locals.sessionToken = session.token;
  next();
};
