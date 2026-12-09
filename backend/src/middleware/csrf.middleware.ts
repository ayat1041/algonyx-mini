import type { RequestHandler } from 'express';
import { CSRF_HEADER_NAME, SESSION_COOKIE_NAME } from '@/constants/variables';
import { ERROR_MESSAGES } from '@/constants/messages';
import { findValidSession } from '@/domain/sessions/sessions.queries';
import { createError } from '@/middleware/error.middleware';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

/**
 * CSRF check (stops another website from sending requests with our cookies).
 *
 * The browser sends cookies to our API automatically, even when the request
 * starts on someone else's site. So for anything that CHANGES data, we also
 * require the x-csrf-token header. Only our own pages can read the
 * csrf_token cookie and copy it into that header (fetch-with-cookies.ts
 * does it).
 *
 * Runs for every request (mounted in app.ts), before any route.
 */
export const csrfProtection: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.includes(req.method)) return next();

  const sessionToken: string | undefined = req.cookies?.[SESSION_COOKIE_NAME];
  // No session yet (e.g. sign-in): nothing to protect. Private routes are
  // still closed by isAuthenticated().
  if (!sessionToken) return next();

  const session = findValidSession(sessionToken);
  if (session && req.get(CSRF_HEADER_NAME) !== session.csrfToken) {
    throw createError.forbidden(ERROR_MESSAGES.CSRF_INVALID, 'missing or wrong x-csrf-token header');
  }
  next();
};
