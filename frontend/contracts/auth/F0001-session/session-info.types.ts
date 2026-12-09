import type { ApiResponse } from '@/contracts/base.types';
import type { Permission, RoleName } from '@/shared/constants/permissions';

/** GET /api/auth/v1/session-info — who is signed in, and what they may do. */
export interface SessionInfoData {
  user: { id: string; name: string; email: string; role: RoleName };
  permissions: Permission[];
  /** Frontend pages this user may open. The Next.js middleware reads it. */
  allowedRoutes: string[];
}

export type SessionInfoResponseType = ApiResponse<SessionInfoData>;
