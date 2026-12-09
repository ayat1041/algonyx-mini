import type { RequestHandler } from 'express';
import { SUCCESS_MESSAGES } from '@/constants/messages';
import { sendSuccess } from '@/utils/response.utils';
import { updateTaskService } from '../services/update-task.service';
import type { EmptyData } from '@/contracts/base.types';
import type { TaskRecord } from '@/data/tables.types';
import type { UpdateTaskPayloadValidationSchemaType } from '@/contracts/tasks/F0002-task-management/update-task.types';

export const updateTaskController: RequestHandler = (_req, res) => {
  // Read the task from res.locals (resolveResources loaded it), not req.params.
  const [task] = res.locals.resourceData as TaskRecord[];
  const payload = res.locals.validated as UpdateTaskPayloadValidationSchemaType;
  updateTaskService(task!, payload);
  sendSuccess<EmptyData>(res, 200, SUCCESS_MESSAGES.TASK_UPDATED, {});
};
