import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { setSessionCookies } from '@/utils/cookie.utils';
import { signInService } from '../services/sign-in.service';
import type { EmptyData } from '@/contracts/base.types';
import type { SignInPayloadValidationSchemaType } from '@/contracts/auth/F0001-session/sign-in.types';

/**
 * A controller only does request/response work: read what the middleware
 * prepared, call the service, send the reply. No business rules here.
 */
export const signInController: RequestHandler = (_req, res) => {
  const payload = res.locals.validated as SignInPayloadValidationSchemaType;
  const session = signInService(payload);
  setSessionCookies(res, session);
  sendSuccess<EmptyData>(res, 200, SUCCESS_MESSAGES.SIGNED_IN, {});
};
