export interface TaskAssignmentListItem {
  id: string;
  _id: string;
  assignmentCode: string;
  task: string;
  taskId: string;
  taskCode: string;
  assignee: string;
  assigneeId: string;
  role: string;
  allocated: string;
  week: string;
  weekStart: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskAssignmentStats {
  hoursThisWeek: number;
}

export interface TaskAssignmentListResult {
  taskAssignments: TaskAssignmentListItem[];
  total: number;
  page: number;
  limit: number;
  stats: TaskAssignmentStats;
}
