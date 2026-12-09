/**
 * API LAYER — one function per HTTP call. Nothing else.
 *   - sends the request through the fetch wrapper
 *   - on a non-OK reply, throws an error carrying the backend's message + status
 *   - returns the contract's reply type
 * No validation, no reshaping, no toast.
 */
import { api, fetchWithCookies } from '@/shared/api/fetch-with-cookies';
import { createApiErrorFromResponse } from '@/shared/utils/error-handling';
import { AUTH_ENDPOINTS } from './api-constants';
import type { SuccessResponse, EmptyData } from '@/contracts/base.types';
import type { SignInPayloadValidationSchemaType } from '@/contracts/auth/F0001-session/sign-in.types';
import type { SessionInfoData } from '@/contracts/auth/F0001-session/session-info.types';

/**
 * EXAMPLE — fetchWithCookies called directly, with a full `init` object.
 *
 * This is exactly what `api.post(AUTH_ENDPOINTS.SIGN_IN, payload)` does for
 * you. The other functions in this file use the `api.*` short forms; use
 * fetchWithCookies directly only when a short form doesn't fit (a FormData
 * upload, an AbortController signal, an unusual header).
 */
export async function signIn(payload: SignInPayloadValidationSchemaType): Promise<SuccessResponse<EmptyData>> {
  const response = await fetchWithCookies(AUTH_ENDPOINTS.SIGN_IN, {
    method: 'POST', //                                 → wrapper adds x-csrf-token (not GET)
    headers: { 'Content-Type': 'application/json' }, //  → the body is JSON
    body: JSON.stringify(payload),
  });
  // The wrapper also added: the base URL, credentials: 'include' (cookies).
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}

export async function signOut(): Promise<SuccessResponse<EmptyData>> {
  const response = await api.post(AUTH_ENDPOINTS.SIGN_OUT);
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}

export async function getSessionInfo(): Promise<SuccessResponse<SessionInfoData>> {
  const response = await api.get(AUTH_ENDPOINTS.SESSION_INFO);
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}
