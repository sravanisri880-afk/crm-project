export interface MilestoneListItem {
  id: string;
  _id: string;
  milestoneCode: string;
  name: string;
  project: string;
  projectId: string;
  due: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface MilestoneStats {
  delayed: number;
}

export interface MilestoneListResult {
  milestones: MilestoneListItem[];
  total: number;
  page: number;
  limit: number;
  stats: MilestoneStats;
}
