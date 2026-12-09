import UserRow from '../(table)/UserRow';
import { USERS_PAGE } from '../../utils/testids';
import type { UsersPresenterProps } from '../../types/users.component.types';

/** PRESENTER — layout only. */
export default function UsersPresenter({ users }: UsersPresenterProps) {
  return (
    <table className="w-full text-left" data-testid={USERS_PAGE.TABLE}>
      <thead className="text-xs uppercase text-slate-500">
        <tr>
          <th className="p-2">Name</th>
          <th className="p-2">Email</th>
          <th className="p-2">Role</th>
        </tr>
      </thead>
      <tbody>
        {users.map(user => (
          <UserRow key={user.id} user={user} />
        ))}
      </tbody>
    </table>
  );
}
