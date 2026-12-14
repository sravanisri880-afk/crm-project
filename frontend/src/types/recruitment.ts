export interface JobPostingListItem {
  id: string;
  _id: string;
  code: string;
  title: string;
  department: string;
  departmentId: string;
  openings: number;
  applicants: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecruitmentStats {
  openRoles: number;
}

export interface JobPostingListResult {
  jobPostings: JobPostingListItem[];
  total: number;
  page: number;
  limit: number;
  stats: RecruitmentStats;
}
