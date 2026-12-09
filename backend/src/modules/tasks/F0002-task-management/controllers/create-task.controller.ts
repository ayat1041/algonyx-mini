import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { createTaskService } from '../services/create-task.service';
import type { EmptyData } from '@/contracts/base.types';
import type { CreateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/create-task.types';

export const createTaskController: RequestHandler = (_req, res) => {
  const payload = res.locals.validated as CreateTaskPayloadValidationSchemaType;
  createTaskService(res.locals.userId!, payload);
  sendSuccess<EmptyData>(res, 201, SUCCESS_MESSAGES.TASK_CREATED, {});
};
