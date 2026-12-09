import { z } from 'zod';
import type { ApiResponse, EmptyData } from '@/contracts/base.types';

/** POST /api/auth/v1/sign-in */
export const SignInPayloadValidationSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export type SignInPayloadValidationSchemaType = z.infer<typeof SignInPayloadValidationSchema>;

export type SignInResponseType = ApiResponse<EmptyData>;
