import { AppRole } from '../constants/roles';
import { useCurrentRole } from '../hooks/useCurrentRole';
import { MyTimesheetsPage } from './MyTimesheetsPage';
import { PmTimesheetManagementPage } from './PmTimesheetManagementPage';

/**
 * My workspace → My timesheets.
 * Project Managers get the PM management UI (My + Team tabs).
 * All other roles get the standard employee weekly timesheet UI.
 */
export function MyTimesheetsEntryPage() {
  const role = useCurrentRole();
  if (role === AppRole.PROJECT_MANAGER) {
    return <PmTimesheetManagementPage />;
  }
  return <MyTimesheetsPage />;
}
