import { deleteSession } from '@/domain/sessions/sessions.queries';

export function signOutService(sessionToken: string): void {
  deleteSession(sessionToken);
}
