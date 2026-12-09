import { z } from 'zod';
import type { ApiResponse, EmptyData } from '@/contracts/base.types';

/** POST /api/tasks/v1/tasks */
export const CreateTaskPayloadValidationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title.')
    .max(100, 'Title must be 100 characters or fewer.'),
});

export type CreateTaskPayloadValidationSchemaType = z.infer<typeof CreateTaskPayloadValidationSchema>;

export type CreateTaskResponseType = ApiResponse<EmptyData>;
