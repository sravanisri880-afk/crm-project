import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { MyTaskListItem, MyTaskListResult, MyTaskStats } from '../types/myTask';

function myTaskPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.title !== undefined && form.title.trim() !== '') {
    payload.title = form.title.trim();
  }
  if (form.project !== undefined && form.project.trim() !== '') {
    payload.project = form.project.trim();
  }
  if (form.due !== undefined && form.due.trim() !== '') {
    payload.due = form.due.trim();
  }
  if (form.priority !== undefined && form.priority.trim() !== '') {
    payload.priority = form.priority.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listMyTasksRequest(): Promise<MyTaskListResult> {
  const response = await api.get<ApiSuccess<MyTaskListResult>>('/my-tasks');
  return response.data.data;
}

export async function getMyTaskStatsRequest(): Promise<MyTaskStats> {
  const response = await api.get<ApiSuccess<{ stats: MyTaskStats }>>('/my-tasks/statistics');
  return response.data.data.stats;
}

export async function createMyTaskRequest(payload: Record<string, string>): Promise<MyTaskListItem> {
  const response = await api.post<ApiSuccess<{ myTask: MyTaskListItem }>>(
    '/my-tasks',
    myTaskPayload(payload),
  );
  return response.data.data.myTask;
}

export async function updateMyTaskRequest(
  id: string,
  payload: Record<string, string>,
): Promise<MyTaskListItem> {
  const response = await api.put<ApiSuccess<{ myTask: MyTaskListItem }>>(
    `/my-tasks/${id}`,
    myTaskPayload(payload),
  );
  return response.data.data.myTask;
}

export async function deleteMyTaskRequest(id: string): Promise<void> {
  await api.delete(`/my-tasks/${id}`);
}

export function myTaskStatsToCards(stats: MyTaskStats) {
  return [{ label: 'Open', value: String(stats.open) }];
}
