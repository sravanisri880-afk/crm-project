export interface SlaPolicyListItem {
  id: string;
  _id: string;
  slaCode: string;
  name: string;
  project: string;
  projectId: string;
  priority: string;
  firstResponse: string;
  resolution: string;
  compliance: string;
  createdAt: string;
  updatedAt: string;
}

export interface SlaStats {
  avgCompliance: string;
}

export interface SlaListResult {
  slaPolicies: SlaPolicyListItem[];
  total: number;
  page: number;
  limit: number;
  stats: SlaStats;
}
