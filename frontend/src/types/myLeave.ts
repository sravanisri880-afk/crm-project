export interface MyLeaveListItem {
  id: string;
  _id: string;
  code: string;
  employee: string;
  employeeId: string;
  employeeUserId: string;
  type: string;
  leaveType: string;
  from: string;
  to: string;
  status: string;
  canApprove: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MyLeaveStats {
  pending: number;
}

export interface MyLeaveListResult {
  myLeaveRequests: MyLeaveListItem[];
  total: number;
  page: number;
  limit: number;
  stats: MyLeaveStats;
}
