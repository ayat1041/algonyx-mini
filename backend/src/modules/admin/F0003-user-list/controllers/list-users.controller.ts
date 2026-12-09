import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { listUsersService } from '../services/list-users.service';
import type { UserListRow } from '@/contracts/admin/F0003-user-list/list-users.types';

export const listUsersController: RequestHandler = (_req, res) => {
  sendSuccess<{ users: UserListRow[] }>(res, 200, SUCCESS_MESSAGES.USERS_LISTED, {
    users: listUsersService(),
  });
};
