export interface OfferListItem {
  id: string;
  _id: string;
  documentCode: string;
  name: string;
  customer: string;
  amount: string;
  amountValue: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfferStats {
  inFlight: number;
}

export interface OfferListResult {
  offers: OfferListItem[];
  total: number;
  page: number;
  limit: number;
  stats: OfferStats;
}
