import { ERROR_MESSAGES } from '@/constants/messages';
import { findUserByEmail } from '@/domain/users/users.queries';
import { createSession } from '@/domain/sessions/sessions.queries';
import { createError } from '@/middleware/error.middleware';
import { verifyPassword } from '@/utils/password.utils';
import type { SessionRecord } from '@/data/tables.types';
import type { SignInPayloadValidationSchemaType } from '@/contracts/auth/F0001-session/sign-in.types';

/**
 * Checks the email + password and opens a session.
 * Same message for "no such email" and "wrong password", so nobody can use
 * this form to find out which emails have accounts.
 */
export function signInService(payload: SignInPayloadValidationSchemaType): SessionRecord {
  const user = findUserByEmail(payload.email);
  if (!user || !verifyPassword(payload.password, user.passwordHash)) {
    throw createError.unauthorized(ERROR_MESSAGES.INVALID_CREDENTIALS);
  }
  return createSession(user.id);
}
