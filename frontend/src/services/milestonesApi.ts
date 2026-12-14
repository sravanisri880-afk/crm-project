import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { MilestoneListItem, MilestoneListResult, MilestoneStats } from '../types/milestone';

function milestonePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined && form.name.trim() !== '') {
    payload.name = form.name.trim();
  }
  if (form.project !== undefined && form.project.trim() !== '') {
    payload.project = form.project.trim();
  }
  if (form.due !== undefined && form.due.trim() !== '') {
    payload.due = form.due.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listMilestonesRequest(): Promise<MilestoneListResult> {
  const response = await api.get<ApiSuccess<MilestoneListResult>>('/milestones');
  return response.data.data;
}

export async function getMilestoneStatsRequest(): Promise<MilestoneStats> {
  const response = await api.get<ApiSuccess<{ stats: MilestoneStats }>>('/milestones/statistics');
  return response.data.data.stats;
}

export async function createMilestoneRequest(
  payload: Record<string, string>,
): Promise<MilestoneListItem> {
  const response = await api.post<ApiSuccess<{ milestone: MilestoneListItem }>>(
    '/milestones',
    milestonePayload(payload),
  );
  return response.data.data.milestone;
}

export async function updateMilestoneRequest(
  id: string,
  payload: Record<string, string>,
): Promise<MilestoneListItem> {
  const response = await api.put<ApiSuccess<{ milestone: MilestoneListItem }>>(
    `/milestones/${id}`,
    milestonePayload(payload),
  );
  return response.data.data.milestone;
}

export async function deleteMilestoneRequest(id: string): Promise<void> {
  await api.delete(`/milestones/${id}`);
}

export function milestoneStatsToCards(stats: MilestoneStats) {
  return [{ label: 'Delayed', value: String(stats.delayed) }];
}
