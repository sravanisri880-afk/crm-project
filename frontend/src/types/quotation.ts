export interface QuotationListItem {
  id: string;
  _id: string;
  quotationNumber: string;
  customer: string;
  customerId: string;
  amount: string;
  amountValue: number;
  valid: string;
  owner: string;
  ownerId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationStats {
  awaitingResponse: number;
  acceptedYtd: number;
  acceptedYtdLabel: string;
}

export interface QuotationListResult {
  quotations: QuotationListItem[];
  total: number;
  page: number;
  limit: number;
  stats: QuotationStats;
}
