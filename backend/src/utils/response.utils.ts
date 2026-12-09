import type { Response } from 'express';
import type { SuccessResponse } from '@/contracts/base.types';

/**
 * Every success reply has the same shape: { success, message, data }.
 * Errors get { success: false, message } from the error middleware.
 */
export function sendSuccess<T>(
  res: Response,
  status: number,
  message: string,
  data: T
): void {
  const body: SuccessResponse<T> = { success: true, message, data };
  res.status(status).json(body);
}
