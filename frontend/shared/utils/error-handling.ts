/**
 * Pure error helpers (no React, no toast). Used by api/ and hooks/.
 * In Algonyx: @repo/utilities/error-handling
 */
import { SERVICE_UNAVAILABLE_MESSAGE, UNEXPECTED_ERROR_MESSAGE } from '@/shared/constants/messages';

/** An Error that also carries the HTTP status. */
export interface ErrorWithStatus extends Error {
  status: number;
}

/** Build the error an api/ function throws. The message is the backend's, as sent. */
export function createApiError(message: string | undefined, status: number): ErrorWithStatus {
  return Object.assign(new Error(message || UNEXPECTED_ERROR_MESSAGE), { status });
}

/**
 * Turns a FAILED reply into a normal Error carrying the backend's message
 * and the HTTP status. Used in every api/ function:
 *
 *   if (!response.ok) throw await createApiErrorFromResponse(response);
 *
 * WHY: fetch() does NOT throw on 4xx/5xx — a 403 is a "successful" fetch with
 * response.ok === false. Something has to stop the success path and say why.
 *
 * THE DIFFERENCE — the viewer deletes a task, the API answers:
 *   HTTP 403  { "success": false, "message": "You do not have permission to do this." }
 *
 *   ✗ WITHOUT it (written by hand):
 *       const body = await response.json();   // crashes with a JSON parse error if a
 *                                             //   proxy sent an HTML error page
 *       throw new Error(body.message);        // status is LOST → callers can't tell
 *                                             //   401 (signed out) from 422 (bad input)
 *
 *   ✓ WITH it:
 *       → Error { message: "You do not have permission to do this.", status: 403 }
 *       - body not JSON?  → no crash; message falls back to UNEXPECTED_ERROR_MESSAGE
 *       - status kept     → callers can branch on it
 *       - message as sent → the backend's words, never our own
 *
 * WHO READS IT (the error travels up through service → handler / hook → UI):
 *   handleErrorToast        message → toast; status 422 → one toast with a list
 *   SignInForm / AddTask    status 422 → parseFieldErrors(message) → error under each field
 *   auth-service            status 401 → returns null ("not signed in" is normal)
 *   TasksPage               message → shown inline when the list can't load
 */
export async function createApiErrorFromResponse(response: Response): Promise<ErrorWithStatus> {
  const body: { message?: string } | null = await response.json().catch(() => null);
  return createApiError(body?.message, response.status);
}

export function createServiceUnavailableError(): ErrorWithStatus {
  return createApiError(SERVICE_UNAVAILABLE_MESSAGE, 503);
}

/** A proxy's HTML error page instead of our JSON. */
export function isGatewayErrorPage(response: Response): boolean {
  return (
    [502, 503, 504].includes(response.status) &&
    !response.headers.get('content-type')?.includes('application/json')
  );
}

export function getErrorStatus(error: unknown): number | null {
  const status = (error as { status?: unknown } | null)?.status;
  return typeof status === 'number' ? status : null;
}

export function getErrorMessage(error: unknown): string {
  const message = (error as { message?: unknown } | null)?.message;
  return typeof message === 'string' && message.trim() ? message : UNEXPECTED_ERROR_MESSAGE;
}

/**
 * "title: Enter a title.(-)email: Bad email"  →  ["Enter a title.", "Bad email"]
 * (the 422 format the backend's validation middleware writes)
 */
export function parseValidationErrors(message: string): string[] {
  const errors = message
    .split('(-)')
    .map(part => {
      const colon = part.indexOf(':');
      return (colon === -1 ? part : part.slice(colon + 1)).trim();
    })
    .filter(Boolean);
  return errors.length > 0 ? errors : [message];
}

/** Same message, as { field: text } — to put each error under its form field. */
export function parseFieldErrors(message: string): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const part of message.split('(-)')) {
    const colon = part.indexOf(':');
    if (colon <= 0) continue;
    const field = part.slice(0, colon).trim();
    const text = part.slice(colon + 1).trim();
    if (field && text && !(field in fieldErrors)) fieldErrors[field] = text;
  }
  return fieldErrors;
}
