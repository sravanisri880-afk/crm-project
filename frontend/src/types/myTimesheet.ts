export interface MyTimesheetListItem {
  id: string;
  _id: string;
  timesheetCode: string;
  employee: string;
  employeeId: string;
  /** User id of the employee (for filtering "my" rows for approver roles). */
  employeeUserId: string;
  project: string;
  projectId: string;
  date: string;
  login: string;
  logout: string;
  hours: number;
  status: string;
  canApprove: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MyTimesheetStats {
  hoursThisWeek: number;
}

export interface MyTimesheetListResult {
  myTimesheets: MyTimesheetListItem[];
  total: number;
  page: number;
  limit: number;
  stats: MyTimesheetStats;
}

export interface MyTimesheetEntryContext {
  date: string;
  login: string;
  logout: string;
  project: string;
  incompletePreviousDay: boolean;
  timesheetId: string;
}

export type MyTimesheetWeekApprovalStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'INCOMPLETE'
  | 'REVERTED';

export interface MyTimesheetWeekApprovalItem {
  id: string;
  employee: string;
  employeeId: string;
  employeeUserId: string;
  employeeCode: string;
  project: string;
  projectId: string;
  projectCode: string;
  weekFrom: string;
  weekTo: string;
  totalHours: number;
  daysSubmitted: number;
  expectedWorkingDays: number;
  status: MyTimesheetWeekApprovalStatus;
  canApprove: boolean;
  canRevert: boolean;
  timesheetIds: string[];
}

export interface MyTimesheetWeekApprovalListResult {
  approvals: MyTimesheetWeekApprovalItem[];
  total: number;
  page: number;
  limit: number;
  weekFrom: string;
  weekTo: string;
}

export type MyTimesheetWeekApprovalStatusFilter =
  | 'pending'
  | 'approved'
  | 'incomplete'
  | 'reverted';
