export interface TaskListItem {
  id: string;
  _id: string;
  taskCode: string;
  title: string;
  project: string;
  projectId: string;
  assignee: string;
  assigneeId: string;
  priority: string;
  due: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  open: number;
  urgent: number;
}

export interface TaskListResult {
  tasks: TaskListItem[];
  total: number;
  page: number;
  limit: number;
  stats: TaskStats;
}
