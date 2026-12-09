import { USERS_PAGE } from '../../utils/testids';
import type { UserRowProps } from '../../types/users.component.types';

export default function UserRow({ user }: UserRowProps) {
  return (
    <tr className="border-t border-slate-200" data-testid={`${USERS_PAGE.ROW_PREFIX}-${user.id}`}>
      <td className="p-2">{user.name}</td>
      <td className="p-2">{user.email}</td>
      <td className="p-2 capitalize">{user.role}</td>
    </tr>
  );
}
