export interface ChartAccountListItem {
  id: string;
  code: string;
  name: string;
  type: string;
  parentId: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChartAccountListResult {
  accounts: ChartAccountListItem[];
  total: number;
  page: number;
  limit: number;
}
