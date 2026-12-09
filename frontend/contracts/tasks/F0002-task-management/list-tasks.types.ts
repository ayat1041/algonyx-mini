import { z } from 'zod';
import type { ApiResponse } from '@/contracts/base.types';

/** GET /api/tasks/v1/tasks?search=&limit=&offset= */
export const ListTasksQueryValidationSchema = z.object({
  search: z.string().trim().max(100).default(''),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  offset: z.coerce.number().int().min(0).default(0),
});

export type ListTasksQueryValidationSchemaType = z.infer<typeof ListTasksQueryValidationSchema>;

export interface TaskListRow {
  id: string;
  title: string;
  isDone: boolean;
  ownerName: string;
  /** ISO date string — JSON has no Date type. */
  createdAt: string;
  /**
   * Worked out by the SERVER from the same policy the PATCH/DELETE routes use.
   * The frontend shows or hides buttons from these flags and never repeats
   * the rule itself.
   */
  canUpdate: boolean;
  canDelete: boolean;
}

export interface ListTasksData {
  tasks: TaskListRow[];
  pagination: { total: number; limit: number; offset: number };
}

export type ListTasksResponseType = ApiResponse<ListTasksData>;
