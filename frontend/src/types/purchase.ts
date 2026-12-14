export interface PurchaseListItem {
  id: string;
  _id: string;
  poNumber: string;
  vendor: string;
  vendorId: string;
  item: string;
  amount: string;
  amountValue: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseStats {
  pendingApproval: number;
}

export interface PurchaseListResult {
  purchases: PurchaseListItem[];
  total: number;
  page: number;
  limit: number;
  stats: PurchaseStats;
}
