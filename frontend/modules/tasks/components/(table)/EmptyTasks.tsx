import { TASKS_TABLE } from '../../utils/testids';

export default function EmptyTasks() {
  return (
    <p className="rounded border border-dashed border-slate-300 p-6 text-center text-slate-500" data-testid={TASKS_TABLE.EMPTY}>
      No tasks found.
    </p>
  );
}
