export interface OverviewDashboardStats {
  pipeline: number;
  pipelineLabel: string;
  openOpportunities: number;
  activeProjects: number;
  atRiskProjects: number;
  openTickets: number;
  slaRiskTickets: number;
  arOutstanding: number;
  arOutstandingLabel: string;
  overdueInvoiceCount: number;
}

export interface OverviewModuleHealthRow {
  label: string;
  value: number;
}

export interface OverviewLeadRow {
  id: string;
  name: string;
  company: string;
  status: string;
}

export interface OverviewFeedItem {
  id: string;
  subject: string;
  status: string;
  source: 'follow-up' | 'ticket';
}

export interface OverviewDashboardResult {
  stats: OverviewDashboardStats;
  moduleHealth: OverviewModuleHealthRow[];
  latestLeads: OverviewLeadRow[];
  followUpsAndTickets: OverviewFeedItem[];
}
