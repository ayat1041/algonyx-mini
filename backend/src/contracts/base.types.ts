/**
 * The reply envelope every endpoint uses.
 *
 * WHY A `contracts/` FOLDER: a contract is the request schema + reply type of
 * one endpoint. Backend and frontend must agree on it. In Algonyx there is ONE
 * copy, in packages/schemas-types, imported by both apps. algonyx-mini has no
 * shared packages, so the frontend keeps a copy in frontend/contracts with the
 * same file names. If you change one, change the other.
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
