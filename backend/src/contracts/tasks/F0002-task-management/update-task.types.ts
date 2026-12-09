import { z } from 'zod';
import type { ApiResponse, EmptyData } from '@/contracts/base.types';

/** PATCH /api/tasks/v1/tasks/:taskId */
export const UpdateTaskPayloadValidationSchema = z.object({
  isDone: z.boolean('isDone must be true or false.'),
});

export type UpdateTaskPayloadValidationSchemaType = z.infer<typeof UpdateTaskPayloadValidationSchema>;

export type UpdateTaskResponseType = ApiResponse<EmptyData>;
