import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { HrDashboardResult, HrDashboardStats } from '../types/hrDashboard';

export async function getHrDashboardRequest(): Promise<HrDashboardResult> {
  const response = await api.get<ApiSuccess<HrDashboardResult>>('/dashboards/hr');
  return response.data.data;
}

export function hrDashboardStatsToCards(stats: HrDashboardStats) {
  return [
    {
      label: 'Headcount',
      value: String(stats.headcount),
      hint: `${stats.departmentCount} departments`,
    },
    {
      label: 'On leave',
      value: String(stats.onLeave),
      hint: stats.onLeaveHint,
    },
    {
      label: 'Open roles',
      value: String(stats.openRoles),
      hint: 'Recruitment',
    },
    {
      label: `${stats.payrollMonth} payroll`,
      value: stats.payrollNetLabel,
      hint: stats.payrollStatusHint,
    },
  ];
}
