import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { listTasksService } from '../services/list-tasks.service';
import type {
  ListTasksData,
  ListTasksQueryValidationSchemaType,
} from '@/contracts/tasks/F0002-task-management/list-tasks.types';

export const listTasksController: RequestHandler = (_req, res) => {
  const query = res.locals.validated as ListTasksQueryValidationSchemaType;
  const data = listTasksService(res.locals.userId!, res.locals.permissions!, query);
  sendSuccess<ListTasksData>(res, 200, SUCCESS_MESSAGES.TASKS_LISTED, data);
};
