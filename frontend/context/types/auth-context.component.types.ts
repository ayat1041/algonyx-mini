import type { ReactNode } from 'react';
import type { Permission } from '@/shared/constants/permissions';
import type { SessionInfoData } from '@/contracts/auth/F0001-session/session-info.types';

export interface AuthProviderProps {
  children: ReactNode;
}

export interface AuthContextValue {
  user: SessionInfoData['user'] | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** true when the signed-in user has this permission — for showing/hiding UI. */
  can: (permission: Permission) => boolean;
  logout: () => Promise<void>;
}
