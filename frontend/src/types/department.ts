export interface DepartmentListItem {
  id: string;
  _id: string;
  code: string;
  name: string;
  head: string;
  headId: string;
  members: number;
  budget: string;
  budgetValue: number;
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentStats {
  headcount: number;
}

export interface DepartmentListResult {
  departments: DepartmentListItem[];
  total: number;
  page: number;
  limit: number;
  stats: DepartmentStats;
}
