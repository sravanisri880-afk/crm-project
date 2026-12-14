import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { FollowUpListItem, FollowUpListResult, FollowUpStats } from '../types/followUp';

export async function listFollowUpsRequest(): Promise<FollowUpListResult> {
  const response = await api.get<ApiSuccess<FollowUpListResult>>('/follow-ups');
  return response.data.data;
}

export async function getFollowUpStatsRequest(): Promise<FollowUpStats> {
  const response = await api.get<ApiSuccess<{ stats: FollowUpStats }>>('/follow-ups/statistics');
  return response.data.data.stats;
}

export async function createFollowUpRequest(
  payload: Record<string, string>,
): Promise<FollowUpListItem> {
  const response = await api.post<ApiSuccess<{ followUp: FollowUpListItem }>>(
    '/follow-ups',
    payload,
  );
  return response.data.data.followUp;
}

export async function updateFollowUpRequest(
  id: string,
  payload: Record<string, string>,
): Promise<FollowUpListItem> {
  const response = await api.put<ApiSuccess<{ followUp: FollowUpListItem }>>(
    `/follow-ups/${id}`,
    payload,
  );
  return response.data.data.followUp;
}

export async function deleteFollowUpRequest(id: string): Promise<void> {
  await api.delete(`/follow-ups/${id}`);
}

export function followUpStatsToCards(stats: FollowUpStats) {
  return [
    { label: 'Due this week', value: String(stats.dueThisWeek) },
    { label: 'Completed', value: String(stats.completed) },
  ];
}
