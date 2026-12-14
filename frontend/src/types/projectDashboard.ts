export interface ProjectDashboardStats {
  activeProjects: number;
  onHold: number;
  delayedMilestones: number;
  delayedMilestoneHint: string;
  hoursThisWeek: number;
  openTasks: number;
  urgentTasks: number;
}

export interface ProjectDashboardProjectRow {
  name: string;
  customer: string;
  health: string;
  status: string;
}

export interface ProjectDashboardTrendRow {
  label: string;
  value: number;
}

export interface ProjectDashboardResult {
  stats: ProjectDashboardStats;
  trends: ProjectDashboardTrendRow[];
  projects: ProjectDashboardProjectRow[];
}
