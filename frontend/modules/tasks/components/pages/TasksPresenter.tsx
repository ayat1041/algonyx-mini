import SearchSection from '../(header)/SearchSection';
import AddTask from '../(header)/AddTask';
import AddSampleTaskOnServer from '../(header)/AddSampleTaskOnServer';
import BulkActions from '../(table)/BulkActions';
import TableSection from '../(table)/TableSection';
import type { TasksPresenterProps } from '../../types/tasks.component.types';

/**
 * PRESENTER — layout only. Gets data as props, places the sections.
 * No fetching, no state, no business logic.
 */
export default function TasksPresenter({ tasks, pagination }: TasksPresenterProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SearchSection />
        <div className="flex flex-col items-end gap-2">
          <AddTask />
          <AddSampleTaskOnServer />
        </div>
      </div>
      <BulkActions />
      <TableSection tasks={tasks} pagination={pagination} />
    </div>
  );
}
