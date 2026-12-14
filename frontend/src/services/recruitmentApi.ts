import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { JobPostingListItem, JobPostingListResult, RecruitmentStats } from '../types/recruitment';

function recruitmentPayload(
  form: Record<string, string>,
): Record<string, string | number> {
  const payload: Record<string, string | number> = {};
  if (form.title !== undefined && form.title.trim() !== '') {
    payload.title = form.title.trim();
  }
  if (form.department !== undefined && form.department.trim() !== '') {
    payload.department = form.department.trim();
  }
  if (form.openings !== undefined && form.openings.trim() !== '') {
    payload.openings = Number(form.openings);
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listRecruitmentRequest(): Promise<JobPostingListResult> {
  const response = await api.get<ApiSuccess<JobPostingListResult>>('/recruitment');
  return response.data.data;
}

export async function getRecruitmentStatsRequest(): Promise<RecruitmentStats> {
  const response = await api.get<ApiSuccess<{ stats: RecruitmentStats }>>('/recruitment/statistics');
  return response.data.data.stats;
}

export async function createRecruitmentRequest(
  payload: Record<string, string>,
): Promise<JobPostingListItem> {
  const response = await api.post<ApiSuccess<{ jobPosting: JobPostingListItem }>>(
    '/recruitment',
    recruitmentPayload(payload),
  );
  return response.data.data.jobPosting;
}

export async function updateRecruitmentRequest(
  id: string,
  payload: Record<string, string>,
): Promise<JobPostingListItem> {
  const response = await api.put<ApiSuccess<{ jobPosting: JobPostingListItem }>>(
    `/recruitment/${id}`,
    recruitmentPayload(payload),
  );
  return response.data.data.jobPosting;
}

export async function deleteRecruitmentRequest(id: string): Promise<void> {
  await api.delete(`/recruitment/${id}`);
}

export function recruitmentStatsToCards(stats: RecruitmentStats) {
  return [{ label: 'Open roles', value: String(stats.openRoles) }];
}
