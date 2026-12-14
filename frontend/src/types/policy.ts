export interface PolicyListItem {
  id: string;
  _id: string;
  documentCode: string;
  name: string;
  owner: string;
  updated: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface PolicyStats {
  published: number;
}

export interface PolicyListResult {
  policies: PolicyListItem[];
  total: number;
  page: number;
  limit: number;
  stats: PolicyStats;
}
