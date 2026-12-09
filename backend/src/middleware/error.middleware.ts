import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ERROR_MESSAGES } from '@/constants/messages';
import type { ErrorResponse } from '@/contracts/base.types';

/**
 * An error with an HTTP status. Throw one anywhere (middleware, controller,
 * service) and the error middleware at the end of app.ts turns it into
 * { success: false, message } with that status.
 *
 * Express 5 catches errors thrown in async handlers too, so there is no
 * try/catch in controllers.
 *
 * `logDetails` is for the server log only — never sent to the user.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly logDetails?: string
  ) {
    super(message);
  }
}

export const createError = {
  badRequest: (message: string, logDetails?: string) => new AppError(400, message, logDetails),
  unauthorized: (message: string, logDetails?: string) => new AppError(401, message, logDetails),
  forbidden: (message: string, logDetails?: string) => new AppError(403, message, logDetails),
  notFound: (message: string, logDetails?: string) => new AppError(404, message, logDetails),
  /** 422 — the message is "field: problem(-)field: problem", see validation.middleware.ts */
  validation: (message: string) => new AppError(422, message),
};

/** No route matched. */
export const notFoundHandler: RequestHandler = () => {
  throw createError.notFound(ERROR_MESSAGES.ROUTE_NOT_FOUND);
};

/** The LAST middleware. Every thrown error ends here. */
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  let status = 500;
  let message: string = ERROR_MESSAGES.UNEXPECTED;

  if (error instanceof AppError) {
    status = error.statusCode;
    message = error.message;
    if (error.logDetails) console.warn(`[${status}] ${req.method} ${req.path} — ${error.logDetails}`);
  } else if (error instanceof SyntaxError && 'body' in error) {
    // express.json() could not parse the body
    status = 400;
    message = ERROR_MESSAGES.INVALID_JSON;
  } else {
    // A bug. Log everything, tell the user nothing technical.
    console.error(`[500] ${req.method} ${req.path}`, error);
  }

  const body: ErrorResponse = { success: false, message };
  res.status(status).json(body);
};
