import type { ApiResponse } from '@/contracts/base.types';
import type { RoleName } from '@/shared/constants/permissions';

/** GET /api/admin/v1/users — admin only. */
export interface UserListRow {
  id: string;
  name: string;
  email: string;
  role: RoleName;
}

export type ListUsersResponseType = ApiResponse<{ users: UserListRow[] }>;
