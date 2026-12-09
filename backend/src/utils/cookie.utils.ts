import type { Response } from 'express';
import { env } from '@/config/env';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME } from '@/constants/variables';
import type { SessionRecord } from '@/data/tables.types';

const baseOptions = {
  sameSite: 'lax' as const,
  secure: env.IS_PRODUCTION,
  path: '/',
};

/**
 * Two cookies:
 * - session_token: httpOnly, so page JavaScript can never read it.
 * - csrf_token:    readable by page JavaScript, which copies it into the
 *                  x-csrf-token header on every POST/PATCH/DELETE.
 */
export function setSessionCookies(res: Response, session: SessionRecord): void {
  const maxAge = session.expiresAt.getTime() - Date.now();
  res.cookie(SESSION_COOKIE_NAME, session.token, { ...baseOptions, httpOnly: true, maxAge });
  res.cookie(CSRF_COOKIE_NAME, session.csrfToken, { ...baseOptions, httpOnly: false, maxAge });
}

export function clearSessionCookies(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, baseOptions);
  res.clearCookie(CSRF_COOKIE_NAME, baseOptions);
}
