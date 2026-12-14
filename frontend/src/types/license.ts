export interface LicenseListItem {
  id: string;
  _id: string;
  licenseCode: string;
  name: string;
  seats: number;
  used: number;
  renews: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface LicenseStats {
  seatUtilization: number;
  seatUtilizationLabel: string;
}

export interface LicenseListResult {
  licenses: LicenseListItem[];
  total: number;
  page: number;
  limit: number;
  stats: LicenseStats;
}
