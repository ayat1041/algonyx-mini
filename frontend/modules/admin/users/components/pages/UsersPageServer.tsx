import UsersPresenter from './UsersPresenter';
import * as usersService from '../../services/users-service';

/**
 * SERVER READ — an async Server Component. No React Query, no 'use client':
 * the data is fetched on the server and the HTML arrives already filled in.
 *
 *   page.tsx → UsersPageServer → service → users-server-api → fetchWithCookiesServer → API
 *
 * Compare with TasksPage, which reads in the browser with React Query.
 */
export default async function UsersPageServer() {
  const users = await usersService.getUsers();
  return <UsersPresenter users={users} />;
}
