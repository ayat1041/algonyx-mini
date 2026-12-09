import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { sessionInfoService } from '../services/session-info.service';
import type { SessionInfoData } from '@/contracts/auth/F0001-session/session-info.types';

export const sessionInfoController: RequestHandler = (_req, res) => {
  const data = sessionInfoService(res.locals.userId!);
  sendSuccess<SessionInfoData>(res, 200, SUCCESS_MESSAGES.SESSION_FOUND, data);
};
