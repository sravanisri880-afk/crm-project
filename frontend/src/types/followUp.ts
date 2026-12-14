export interface FollowUpListItem {
  id: string;
  _id: string;
  activityCode: string;
  subject: string;
  related: string;
  relatedType: string;
  relatedId: string;
  type: string;
  due: string;
  owner: string;
  ownerId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FollowUpStats {
  dueThisWeek: number;
  completed: number;
}

export interface FollowUpListResult {
  followUps: FollowUpListItem[];
  total: number;
  page: number;
  limit: number;
  stats: FollowUpStats;
}
