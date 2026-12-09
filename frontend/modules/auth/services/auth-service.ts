/**
 * SERVICE LAYER — the frontend's business logic.
 *   - validates input with the contract's Zod schema before calling the API
 *   - turns replies into what the UI needs (here: "no session" → null)
 * Plain async functions. No React, no toast, no fetch() of its own.
 */
import { ZodError } from 'zod';
import * as authApi from '../api/auth-api';
import { getErrorStatus } from '@/shared/utils/error-handling';
import {
  SignInPayloadValidationSchema,
  type SignInPayloadValidationSchemaType,
} from '@/contracts/auth/F0001-session/sign-in.types';
import type { SessionInfoData } from '@/contracts/auth/F0001-session/session-info.types';

function wrapZodError(error: unknown): never {
  if (error instanceof ZodError) throw new Error(error.issues[0]?.message ?? 'Validation failed');
  throw error; // unchanged — keeps .status for the handler
}

export async function signIn(payload: SignInPayloadValidationSchemaType) {
  try {
    return await authApi.signIn(SignInPayloadValidationSchema.parse(payload));
  } catch (error) {
    wrapZodError(error);
  }
}

export async function signOut() {
  return authApi.signOut();
}

/** The session, or null when nobody is signed in (401 is normal here, not an error). */
export async function getSessionInfo(): Promise<SessionInfoData | null> {
  try {
    const result = await authApi.getSessionInfo();
    return result.data;
  } catch (error) {
    if (getErrorStatus(error) === 401) return null;
    throw error;
  }
}
