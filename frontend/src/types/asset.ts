export interface AssetListItem {
  id: string;
  _id: string;
  assetTag: string;
  name: string;
  type: string;
  serial: string;
  assignee: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetStats {
  assigned: string;
}

export interface AssetListResult {
  assets: AssetListItem[];
  total: number;
  page: number;
  limit: number;
  stats: AssetStats;
}
