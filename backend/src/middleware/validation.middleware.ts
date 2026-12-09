import type { RequestHandler } from 'express';
import type { ZodError, ZodType } from 'zod';
import { createError } from '@/middleware/error.middleware';

/**
 * Turns Zod issues into ONE message: "field: problem(-)field: problem".
 * The frontend splits it back into one error per form field
 * (shared/utils/error-handling.ts → parseFieldErrors).
 */
function formatZodError(error: ZodError): string {
  return error.issues
    .map(issue => `${issue.path.join('.') || 'body'}: ${issue.message}`)
    .join('(-)');
}

/**
 * STEP 3 — "is the request well formed?"
 *
 * Parses req.body / req.query with the endpoint's contract schema. Bad input
 * → 422. Good input → the parsed, typed value in res.locals.validated (with
 * defaults filled in and strings trimmed).
 *
 * In Algonyx the controller calls validateZodSchema itself; here it is a
 * middleware so the whole chain is visible in the routes file.
 */
export const validateRequest =
  (schema: ZodType, source: 'body' | 'query' = 'body'): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      throw createError.validation(formatZodError(result.error));
    }
    res.locals.validated = result.data;
    next();
  };
