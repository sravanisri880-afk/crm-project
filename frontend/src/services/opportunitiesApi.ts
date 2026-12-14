import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type {
  OpportunityListItem,
  OpportunityListResult,
  OpportunityStats,
} from '../types/opportunity';

export async function listOpportunitiesRequest(): Promise<OpportunityListResult> {
  const response = await api.get<ApiSuccess<OpportunityListResult>>('/opportunities');
  return response.data.data;
}

export async function getOpportunityStatsRequest(): Promise<OpportunityStats> {
  const response = await api.get<ApiSuccess<{ stats: OpportunityStats }>>(
    '/opportunities/statistics',
  );
  return response.data.data.stats;
}

export async function createOpportunityRequest(
  payload: Record<string, string>,
): Promise<OpportunityListItem> {
  const response = await api.post<ApiSuccess<{ opportunity: OpportunityListItem }>>(
    '/opportunities',
    payload,
  );
  return response.data.data.opportunity;
}

export async function updateOpportunityRequest(
  id: string,
  payload: Record<string, string>,
): Promise<OpportunityListItem> {
  const response = await api.put<ApiSuccess<{ opportunity: OpportunityListItem }>>(
    `/opportunities/${id}`,
    payload,
  );
  return response.data.data.opportunity;
}

export async function deleteOpportunityRequest(id: string): Promise<void> {
  await api.delete(`/opportunities/${id}`);
}

export function opportunityStatsToCards(stats: OpportunityStats) {
  return [
    { label: 'Open deals', value: String(stats.openDeals) },
    { label: 'Weighted pipeline', value: stats.weightedPipelineLabel },
  ];
}
