import type { RequestHandler } from 'express';

/**
 * Loads the records for a list of ids. Must THROW a 404 when any id is
 * missing, so the controller only ever sees records that exist.
 */
export type ResourceLoader<T> = (ids: string[]) => T[];

/**
 * STEP 4 — "does the thing you are talking about exist?"
 *
 * Reads the id(s) from the URL (`:taskId`) or from the validated body
 * (`taskIds: [...]`), loads the records, and puts them in
 * res.locals.resourceData. authorize() and the controller read them from
 * there — nobody loads them twice.
 *
 * In Algonyx: apps/backend/src/middleware/resolve-resource.middleware.ts
 */
export const resolveResources =
  <T>(
    loader: ResourceLoader<T>,
    key: string,
    { source = 'params' }: { source?: 'params' | 'body' } = {}
  ): RequestHandler =>
  (req, res, next) => {
    const raw =
      source === 'params'
        ? req.params[key]
        : (res.locals.validated as Record<string, unknown> | undefined)?.[key];
    const ids = (Array.isArray(raw) ? raw : [raw]).map(String);

    res.locals.resourceData = loader(ids);
    next();
  };
