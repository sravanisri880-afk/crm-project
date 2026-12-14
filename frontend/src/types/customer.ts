export interface CustomerListItem {
  id: string;
  _id: string;
  customerCode: string;
  name: string;
  industry: string;
  city: string;
  country: string;
  website: string;
  owner: string;
  ownerId: string;
  arr: string;
  arrValue: number;
  status: string;
  convertedFromLeadId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerStats {
  activeAccounts: number;
  arr: number;
  arrLabel: string;
}

export interface CustomerListResult {
  customers: CustomerListItem[];
  total: number;
  page: number;
  limit: number;
  stats: CustomerStats;
}
