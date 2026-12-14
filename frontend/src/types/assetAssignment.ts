export interface AssetAssignmentListItem {
  id: string;
  _id: string;
  assignmentCode: string;
  asset: string;
  assetId: string;
  employee: string;
  employeeId: string;
  from: string;
  until: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetAssignmentStats {
  activeLoans: number;
}

export interface AssetAssignmentListResult {
  assetAssignments: AssetAssignmentListItem[];
  total: number;
  page: number;
  limit: number;
  stats: AssetAssignmentStats;
}
