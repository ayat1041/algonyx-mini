import { z } from 'zod';
import type { ApiResponse, EmptyData } from '@/contracts/base.types';

/**
 * DELETE /api/tasks/v1/tasks — one endpoint for one task AND for many.
 * The ids come in the body, so the route has no :taskId.
 */
export const DeleteTasksPayloadValidationSchema = z.object({
  taskIds: z.array(z.string().min(1)).min(1, 'Select at least one task.').max(50),
});

export type DeleteTasksPayloadValidationSchemaType = z.infer<typeof DeleteTasksPayloadValidationSchema>;

export type DeleteTasksResponseType = ApiResponse<EmptyData>;
