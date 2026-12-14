export interface WarrantyListItem {
  id: string;
  _id: string;
  warrantyCode: string;
  asset: string;
  assetId: string;
  vendor: string;
  vendorId: string | null;
  expires: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface WarrantyStats {
  expiringSoon: number;
}

export interface WarrantyListResult {
  warranty: WarrantyListItem[];
  total: number;
  page: number;
  limit: number;
  stats: WarrantyStats;
}
