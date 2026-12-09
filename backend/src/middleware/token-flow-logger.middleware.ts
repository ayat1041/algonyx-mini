import type { RequestHandler } from 'express';
import { CSRF_HEADER_NAME, SESSION_COOKIE_NAME } from '@/constants/variables';
import { findValidSession } from '@/domain/sessions/sessions.queries';
import { findUserById } from '@/domain/users/users.queries';

/**
 * LEARNING AID (dev only, not in Algonyx) — prints one line per request so
 * you can watch the session token and CSRF token arrive:
 *
 *   PATCH /api/tasks/v1/tasks/9f…  200  from browser
 *         session: 3fa9c1… → member@algonyx.test   csrf: header matches session ✓
 *
 * Tokens are cut to 6 characters. Never log full tokens in a real app.
 */
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];
const short = (value: string) => `${value.slice(0, 6)}…`;

function senderOf(userAgent: string): string {
  if (userAgent.includes('Mozilla')) return 'browser';
  if (userAgent.startsWith('curl')) return 'curl';
  return 'Next.js server'; // middleware.ts or fetchWithCookiesServer
}

export const tokenFlowLogger: RequestHandler = (req, res, next) => {
  if (req.method === 'OPTIONS') return next(); // CORS preflight — carries no tokens

  const token: string | undefined = req.cookies?.[SESSION_COOKIE_NAME];
  const session = token ? findValidSession(token) : undefined;
  const csrfHeader = req.get(CSRF_HEADER_NAME);

  const sessionText = !token
    ? 'none'
    : session
      ? `${short(token)} → ${findUserById(session.userId)?.email ?? 'unknown user'}`
      : `${short(token)} → expired or unknown`;

  const csrfText = SAFE_METHODS.includes(req.method)
    ? `not needed (${req.method})`
    : !session
      ? 'not checked (no session)'
      : !csrfHeader
        ? 'MISSING header ✗'
        : csrfHeader === session.csrfToken
          ? `header ${short(csrfHeader)} matches session ✓`
          : `header ${short(csrfHeader)} WRONG ✗`;

  res.on('finish', () => {
    console.log(
      `${req.method} ${req.originalUrl}  ${res.statusCode}  from ${senderOf(req.get('user-agent') ?? '')}\n` +
        `      session: ${sessionText}   csrf: ${csrfText}`
    );
  });
  next();
};
