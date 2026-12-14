import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { MyLeaveListItem, MyLeaveListResult, MyLeaveStats } from '../types/myLeave';

function myLeavePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.type !== undefined && form.type.trim() !== '') {
    payload.type = form.type.trim();
  }
  if (form.from !== undefined && form.from.trim() !== '') {
    payload.from = form.from.trim();
  }
  if (form.to !== undefined && form.to.trim() !== '') {
    payload.to = form.to.trim();
  }
  // Status is never sent from My Leave UI — create is always PENDING; approve via actions.
  return payload;
}

export async function listMyLeaveRequest(params?: {
  statusGroup?: '' | 'pending' | 'approved';
}): Promise<MyLeaveListResult> {
  const response = await api.get<ApiSuccess<MyLeaveListResult>>('/my-leave', {
    params: {
      ...(params?.statusGroup ? { statusGroup: params.statusGroup } : {}),
    },
  });
  return response.data.data;
}

export async function getMyLeaveStatsRequest(): Promise<MyLeaveStats> {
  const response = await api.get<ApiSuccess<{ stats: MyLeaveStats }>>('/my-leave/statistics');
  return response.data.data.stats;
}

export async function createMyLeaveRequest(
  payload: Record<string, string>,
): Promise<MyLeaveListItem> {
  const response = await api.post<ApiSuccess<{ myLeaveRequest: MyLeaveListItem }>>(
    '/my-leave',
    myLeavePayload(payload),
  );
  return response.data.data.myLeaveRequest;
}

export async function updateMyLeaveRequest(
  id: string,
  payload: Record<string, string>,
): Promise<MyLeaveListItem> {
  const response = await api.put<ApiSuccess<{ myLeaveRequest: MyLeaveListItem }>>(
    `/my-leave/${id}`,
    myLeavePayload(payload),
  );
  return response.data.data.myLeaveRequest;
}

export async function deleteMyLeaveRequest(id: string): Promise<void> {
  await api.delete(`/my-leave/${id}`);
}

export async function approveMyLeaveRequest(id: string): Promise<MyLeaveListItem> {
  const response = await api.post<ApiSuccess<{ myLeaveRequest: MyLeaveListItem }>>(
    `/my-leave/${id}/approve`,
  );
  return response.data.data.myLeaveRequest;
}

export async function revertMyLeaveRequest(id: string): Promise<void> {
  await api.post(`/my-leave/${id}/revert`);
}

export function myLeaveStatsToCards(stats: MyLeaveStats) {
  return [{ label: 'Pending', value: String(stats.pending) }];
}
