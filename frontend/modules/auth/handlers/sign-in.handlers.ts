/**
 * HANDLER LAYER — the toast boundary for MUTATIONS (changes).
 *   call the service → toast.success(the backend's message) → return
 *   on error → handleErrorToast(error) → throw error again
 * `sonner` (toast) is imported ONLY in handlers/.
 */
import { toast } from 'sonner';
import * as authService from '../services/auth-service';
import type { SignInPayloadValidationSchemaType } from '@/contracts/auth/F0001-session/sign-in.types';

/**
 * Sign in.
 *
 * NO error toast here: the sign-in form shows every error itself (under the
 * field, or under the form). One error, one place — never a toast as well.
 * So there is no try/catch: the error just travels up to the form.
 */
export const handleSignIn = async (payload: SignInPayloadValidationSchemaType) => {
  const result = await authService.signIn(payload);
  if (result) toast.success(result.message);
  return result;
};
