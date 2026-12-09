import { toast } from 'sonner';
import * as authService from '../services/auth-service';
import { handleErrorToast } from '@/shared/utils/error-handlers';

/** Sign out. A button in the header — nothing on screen shows its error, so it toasts. */
export const handleSignOut = async () => {
  try {
    const result = await authService.signOut();
    toast.success(result.message);
    return result;
  } catch (error) {
    handleErrorToast(error);
    throw error; // always throw again, so the caller knows it failed
  }
};
