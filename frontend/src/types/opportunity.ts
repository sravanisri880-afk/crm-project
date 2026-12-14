export interface OpportunityListItem {
  id: string;
  _id: string;
  opportunityCode: string;
  name: string;
  customer: string;
  customerId: string;
  amount: string;
  amountValue: number;
  close: string;
  owner: string;
  ownerId: string;
  stage: string;
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityStats {
  openDeals: number;
  weightedPipeline: number;
  weightedPipelineLabel: string;
}

export interface OpportunityListResult {
  opportunities: OpportunityListItem[];
  total: number;
  page: number;
  limit: number;
  stats: OpportunityStats;
}
