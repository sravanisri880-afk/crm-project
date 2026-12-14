import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { OverviewDashboardResult, OverviewDashboardStats } from '../types/overviewDashboard';

export async function getOverviewDashboardRequest(): Promise<OverviewDashboardResult> {
  const response = await api.get<ApiSuccess<OverviewDashboardResult>>('/dashboards/overview');
  return response.data.data;
}

export function overviewDashboardStatsToCards(stats: OverviewDashboardStats) {
  return [
    {
      label: 'Open pipeline',
      value: stats.pipelineLabel,
      hint: `${stats.openOpportunities} active opportunities`,
    },
    {
      label: 'Active projects',
      value: String(stats.activeProjects),
      hint: `${stats.atRiskProjects} at risk`,
    },
    {
      label: 'Open tickets',
      value: String(stats.openTickets),
      hint: `${stats.slaRiskTickets} SLA alert${stats.slaRiskTickets === 1 ? '' : 's'}`,
    },
    {
      label: 'Outstanding AR',
      value: stats.arOutstandingLabel,
      hint:
        stats.overdueInvoiceCount === 0
          ? 'None overdue'
          : `${stats.overdueInvoiceCount} overdue invoice${stats.overdueInvoiceCount === 1 ? '' : 's'}`,
    },
  ];
}
