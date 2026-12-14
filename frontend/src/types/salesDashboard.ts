export interface SalesDashboardStats {
  pipeline: number;
  pipelineLabel: string;
  wonThisQuarter: number;
  wonThisQuarterLabel: string;
  wonThisQuarterCount: number;
  wonThisQuarterHint: string;
  quotesInFlight: number;
  quotesInFlightAmount: number;
  quotesInFlightAmountLabel: string;
  followUpsDue: number;
}

export interface SalesDashboardTrendRow {
  label: string;
  value: number;
}

export interface SalesDashboardOpportunityRow {
  name: string;
  customer: string;
  amount: string;
  stage: string;
}

export interface SalesDashboardResult {
  stats: SalesDashboardStats;
  trends: SalesDashboardTrendRow[];
  opportunities: SalesDashboardOpportunityRow[];
}
