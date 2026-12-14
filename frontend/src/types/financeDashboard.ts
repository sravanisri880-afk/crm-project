export interface FinanceDashboardStats {
  cashOnHand: number;
  cashOnHandLabel: string;
  bankAccountCount: number;
  arOutstanding: number;
  arOutstandingLabel: string;
  overdueCount: number;
  apPending: number;
  apPendingLabel: string;
  apPendingHint: string;
  expensesPending: number;
  expensesPendingLabel: string;
  expensesPendingHint: string;
}

export interface FinanceDashboardInvoiceRow {
  id: string;
  party: string;
  amount: string;
  status: string;
}

export interface FinanceDashboardResult {
  stats: FinanceDashboardStats;
  trends: Array<{ label: string; value: number }>;
  invoices: FinanceDashboardInvoiceRow[];
}
