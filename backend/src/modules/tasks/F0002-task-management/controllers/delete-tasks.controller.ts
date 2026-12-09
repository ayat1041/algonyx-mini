import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { deleteTasksService } from '../services/delete-tasks.service';
import type { EmptyData } from '@/contracts/base.types';
import type { TaskRecord } from '@/data/tables.types';

export const deleteTasksController: RequestHandler = (_req, res) => {
  const tasks = res.locals.resourceData as TaskRecord[];
  const count = deleteTasksService(tasks);
  sendSuccess<EmptyData>(res, 200, SUCCESS_MESSAGES.TASKS_DELETED(count), {});
};
