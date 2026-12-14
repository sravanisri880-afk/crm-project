export interface PaymentListItem {
  id: string;
  _id: string;
  paymentNumber: string;
  party: string;
  type: string;
  method: string;
  amount: string;
  amountValue: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentStats {
  completedToday: number;
  completedTodayLabel: string;
}

export interface PaymentListResult {
  payments: PaymentListItem[];
  total: number;
  page: number;
  limit: number;
  stats: PaymentStats;
}
