import type { Permission } from '@/constants/permissions';

/**
 * `res.locals` is how middleware passes data down the chain.
 * Each middleware fills one field; the controller reads them.
 */
declare global {
  namespace Express {
    interface Locals {
      /** set by isAuthenticated() */
      userId?: string;
      sessionToken?: string;
      /** set by hasPermission() */
      permissions?: Permission[];
      /** set by validateRequest() — the parsed, typed body/query */
      validated?: unknown;
      /** set by resolveResources() — the records the request is about */
      resourceData?: unknown[];
    }
  }
}

export {};
