import { listUsers } from '@/domain/users/users.queries';
import type { UserListRow } from '@/contracts/admin/F0003-user-list/list-users.types';

/** Only the fields the table shows — never the password hash. */
export function listUsersService(): UserListRow[] {
  return listUsers().map(({ id, name, email, role }) => ({ id, name, email, role }));
}
