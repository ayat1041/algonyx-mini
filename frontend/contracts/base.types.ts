/**
 * The reply envelope every endpoint uses.
 *
 * COPY of backend/src/contracts — same files, same names. A contract is the
 * request schema + reply type of one endpoint; both apps must agree on it.
 * In Algonyx there is ONE copy, in packages/schemas-types, imported by both
 * apps. algonyx-mini has no shared packages, so: change one, change the other.
 *
 * Module code never writes its own reply types — it imports them from here.
 */
export interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ErrorResponse {
  success: false;
  message: string;
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

/** `data` of a reply that only carries a message. */
export type EmptyData = Record<string, never>;
