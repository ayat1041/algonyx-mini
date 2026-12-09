import type { UserListRow } from '@/contracts/admin/F0003-user-list/list-users.types';

export interface UsersPresenterProps {
  users: UserListRow[];
}

export interface UserRowProps {
  user: UserListRow;
}
