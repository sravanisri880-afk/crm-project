export interface HrDashboardStats {
  headcount: number;
  departmentCount: number;
  onLeave: number;
  onLeaveHint: string;
  openRoles: number;
  payrollMonth: string;
  payrollNet: number;
  payrollNetLabel: string;
  payrollStatusHint: string;
}

export interface HrDashboardTrendRow {
  label: string;
  value: number;
}

export interface HrDashboardEmployeeRow {
  name: string;
  department: string;
  designation: string;
  status: string;
}

export interface HrDashboardResult {
  stats: HrDashboardStats;
  trends: HrDashboardTrendRow[];
  employees: HrDashboardEmployeeRow[];
}
