export interface LeaveListItem {
  id: string;
  _id: string;
  code: string;
  employee: string;
  employeeId: string;
  employeeCode: string;
  type: string;
  leaveType: string;
  from: string;
  to: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveStats {
  pending: number;
}

export interface LeaveListResult {
  leaveRequests: LeaveListItem[];
  total: number;
  page: number;
  limit: number;
  stats: LeaveStats;
}
