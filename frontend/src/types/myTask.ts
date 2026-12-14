export interface MyTaskListItem {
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

export interface MyTaskStats {
  open: number;
}

export interface MyTaskListResult {
  myTasks: MyTaskListItem[];
  total: number;
  page: number;
  limit: number;
  stats: MyTaskStats;
}
