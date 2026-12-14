import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { ProjectDashboardResult, ProjectDashboardStats } from '../types/projectDashboard';

export async function getProjectDashboardRequest(): Promise<ProjectDashboardResult> {
  const response = await api.get<ApiSuccess<ProjectDashboardResult>>('/dashboards/projects');
  return response.data.data;
}

export function projectDashboardStatsToCards(stats: ProjectDashboardStats) {
  return [
    {
      label: 'Active projects',
      value: String(stats.activeProjects),
      hint: `${stats.onHold} on hold`,
    },
    {
      label: 'Delayed milestones',
      value: String(stats.delayedMilestones),
      hint: stats.delayedMilestoneHint || 'None delayed',
    },
    {
      label: 'Hours this week',
      value: String(stats.hoursThisWeek),
      hint: 'Timesheets',
    },
    {
      label: 'Open tasks',
      value: String(stats.openTasks),
      hint: `${stats.urgentTasks} urgent`,
    },
  ];
}
