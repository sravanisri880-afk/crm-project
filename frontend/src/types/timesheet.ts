export interface TimesheetListItem {
  id: string;
  _id: string;
  timesheetCode: string;
  employee: string;
  employeeId: string;
  employeeCode: string;
  project: string;
  projectId: string;
  date: string;
  hours: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimesheetStats {
  hoursThisWeek: number;
}

export interface TimesheetListResult {
  timesheets: TimesheetListItem[];
  total: number;
  page: number;
  limit: number;
  stats: TimesheetStats;
}
