import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { clearSessionCookies } from '@/utils/cookie.utils';
import { signOutService } from '../services/sign-out.service';
import type { EmptyData } from '@/contracts/base.types';

export const signOutController: RequestHandler = (_req, res) => {
  signOutService(res.locals.sessionToken!);
  clearSessionCookies(res);
  sendSuccess<EmptyData>(res, 200, SUCCESS_MESSAGES.SIGNED_OUT, {});
};
