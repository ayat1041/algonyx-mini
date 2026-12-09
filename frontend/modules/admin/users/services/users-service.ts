import * as usersServerApi from '../api/users-server-api';
import type { UserListRow } from '@/contracts/admin/F0003-user-list/list-users.types';

/** SERVICE — unwraps the reply for the page. */
export async function getUsers(): Promise<UserListRow[]> {
  const { data } = await usersServerApi.getUsers();
  return data.users;
}
