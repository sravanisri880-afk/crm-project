import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { FinanceDashboardResult, FinanceDashboardStats } from '../types/financeDashboard';

export async function getFinanceDashboardRequest(): Promise<FinanceDashboardResult> {
  const response = await api.get<ApiSuccess<FinanceDashboardResult>>('/dashboards/finance');
  return response.data.data;
}

export function financeDashboardStatsToCards(stats: FinanceDashboardStats) {
  return [
    {
      label: 'Cash',
      value: stats.cashOnHandLabel,
      hint: `${stats.bankAccountCount} bank accounts`,
    },
    {
      label: 'AR outstanding',
      value: stats.arOutstandingLabel,
      hint: stats.overdueCount === 0 ? 'None overdue' : `${stats.overdueCount} overdue`,
    },
    {
      label: 'AP pending',
      value: stats.apPendingLabel,
      hint: stats.apPendingHint || 'None pending',
    },
    {
      label: 'Expenses pending',
      value: stats.expensesPendingLabel,
      hint: stats.expensesPendingHint || 'None pending',
    },
  ];
}
