'use client';

import DeleteTasks from './DeleteTasks';
import { useTasksSection } from './TasksSectionContext';
import { TASKS_TABLE } from '../../utils/testids';

/** Shown only while something is selected. Same DeleteTasks as the rows. */
export default function BulkActions() {
  const { selectedIds, clearSelection } = useTasksSection();
  if (selectedIds.length === 0) return null;

  return (
    <div className="flex items-center gap-3 rounded bg-slate-100 px-3 py-2 text-sm" data-testid={TASKS_TABLE.BULK_BAR}>
      <span>{selectedIds.length} selected</span>
      <DeleteTasks taskIds={selectedIds} />
      <button type="button" onClick={clearSelection} className="underline">
        Clear
      </button>
    </div>
  );
}
