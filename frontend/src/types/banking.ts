export interface BankingListItem {
  id: string;
  _id: string;
  bankCode: string;
  account: string;
  type: string;
  balance: string;
  balanceValue: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface BankingStats {
  cashOnHand: number;
  cashOnHandLabel: string;
}

export interface BankingListResult {
  banking: BankingListItem[];
  total: number;
  page: number;
  limit: number;
  stats: BankingStats;
}
