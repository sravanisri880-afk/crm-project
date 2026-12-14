export interface MaintenanceListItem {
  id: string;
  _id: string;
  maintenanceCode: string;
  asset: string;
  assetId: string;
  vendor: string;
  vendorId: string | null;
  due: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceStats {
  overdue: number;
}

export interface MaintenanceListResult {
  maintenance: MaintenanceListItem[];
  total: number;
  page: number;
  limit: number;
  stats: MaintenanceStats;
}
