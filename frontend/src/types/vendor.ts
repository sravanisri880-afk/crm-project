export interface VendorListItem {
  id: string;
  _id: string;
  vendorCode: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface VendorStats {
  activeVendors: number;
}

export interface VendorListResult {
  vendors: VendorListItem[];
  total: number;
  page: number;
  limit: number;
  stats: VendorStats;
}
