export interface ProjectListItem {
  id: string;
  _id: string;
  projectCode: string;
  name: string;
  customer: string;
  customerId: string;
  manager: string;
  managerId: string;
  health: string;
  end: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectStats {
  active: number;
  atRisk: number;
}

export interface ProjectListResult {
  projects: ProjectListItem[];
  total: number;
  page: number;
  limit: number;
  stats: ProjectStats;
}
