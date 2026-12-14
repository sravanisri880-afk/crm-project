export interface ExpenseListItem {
  id: string;
  _id: string;
  expenseCode: string;
  category: string;
  submittedBy: string;
  submittedById: string;
  amount: string;
  amountValue: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseStats {
  pending: number;
  pendingLabel: string;
}

export interface ExpenseListResult {
  expenses: ExpenseListItem[];
  total: number;
  page: number;
  limit: number;
  stats: ExpenseStats;
}
