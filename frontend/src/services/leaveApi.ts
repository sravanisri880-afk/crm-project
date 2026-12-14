import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { LeaveListItem, LeaveListResult, LeaveStats } from '../types/leave';

function leavePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.employee !== undefined) {
    payload.employee = form.employee;
  }
  if (form.type !== undefined) {
    payload.type = form.type;
  }
  if (form.from !== undefined) {
    payload.from = form.from;
  }
  if (form.to !== undefined) {
    payload.to = form.to;
  }
  if (form.status !== undefined) {
    payload.status = form.status;
  }
  return payload;
}

export async function listLeaveRequest(): Promise<LeaveListResult> {
  const response = await api.get<ApiSuccess<LeaveListResult>>('/leave');
  return response.data.data;
}

export async function getLeaveStatsRequest(): Promise<LeaveStats> {
  const response = await api.get<ApiSuccess<{ stats: LeaveStats }>>('/leave/statistics');
  return response.data.data.stats;
}

export async function createLeaveRequest(
  payload: Record<string, string>,
): Promise<LeaveListItem> {
  const response = await api.post<ApiSuccess<{ leaveRequest: LeaveListItem }>>(
    '/leave',
    leavePayload(payload),
  );
  return response.data.data.leaveRequest;
}

export async function updateLeaveRequest(
  id: string,
  payload: Record<string, string>,
): Promise<LeaveListItem> {
  const response = await api.put<ApiSuccess<{ leaveRequest: LeaveListItem }>>(
    `/leave/${id}`,
    leavePayload(payload),
  );
  return response.data.data.leaveRequest;
}

export async function deleteLeaveRequest(id: string): Promise<void> {
  await api.delete(`/leave/${id}`);
}

export function leaveStatsToCards(stats: LeaveStats) {
  return [{ label: 'Pending', value: String(stats.pending) }];
}
