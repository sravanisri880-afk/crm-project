import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { SalesDashboardResult, SalesDashboardStats } from '../types/salesDashboard';

export async function getSalesDashboardRequest(): Promise<SalesDashboardResult> {
  const response = await api.get<ApiSuccess<SalesDashboardResult>>('/dashboards/sales');
  return response.data.data;
}

export function salesDashboardStatsToCards(stats: SalesDashboardStats) {
  const wonHint =
    stats.wonThisQuarterCount === 0
      ? 'None won'
      : stats.wonThisQuarterHint
        ? `${stats.wonThisQuarterCount} · ${stats.wonThisQuarterHint}`
        : `${stats.wonThisQuarterCount} won`;

  return [
    {
      label: 'Pipeline',
      value: stats.pipelineLabel,
      hint: 'Open opportunities',
    },
    {
      label: 'Won this quarter',
      value: stats.wonThisQuarterLabel,
      hint: wonHint,
    },
    {
      label: 'Quotes in flight',
      value: String(stats.quotesInFlight),
      hint: stats.quotesInFlightAmountLabel,
    },
    {
      label: 'Follow-ups due',
      value: String(stats.followUpsDue),
      hint: 'This week',
    },
  ];
}
