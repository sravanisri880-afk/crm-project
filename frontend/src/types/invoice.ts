export interface InvoiceListItem {
  id: string;
  _id: string;
  invoiceNumber: string;
  customer: string;
  customerId: string;
  amount: string;
  amountValue: number;
  due: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceStats {
  outstanding: number;
  outstandingLabel: string;
  overdue: number;
  overdueLabel: string;
}

export interface InvoiceListResult {
  invoices: InvoiceListItem[];
  total: number;
  page: number;
  limit: number;
  stats: InvoiceStats;
}
