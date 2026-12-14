export interface ContractListItem {
  id: string;
  _id: string;
  documentCode: string;
  name: string;
  party: string;
  type: string;
  expires: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContractStats {
  active: number;
}

export interface ContractListResult {
  contracts: ContractListItem[];
  total: number;
  page: number;
  limit: number;
  stats: ContractStats;
}
