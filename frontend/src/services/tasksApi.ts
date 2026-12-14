import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { TaskListItem, TaskListResult, TaskStats } from '../types/task';

function taskPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.title !== undefined && form.title.trim() !== '') {
    payload.title = form.title.trim();
  }
  if (form.project !== undefined && form.project.trim() !== '') {
    payload.project = form.project.trim();
  }
  if (form.assignee !== undefined && form.assignee.trim() !== '') {
    payload.assignee = form.assignee.trim();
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

export async function listTasksRequest(): Promise<TaskListResult> {
  const response = await api.get<ApiSuccess<TaskListResult>>('/tasks');
  return response.data.data;
}

export async function getTaskStatsRequest(): Promise<TaskStats> {
  const response = await api.get<ApiSuccess<{ stats: TaskStats }>>('/tasks/statistics');
  return response.data.data.stats;
}

export async function createTaskRequest(payload: Record<string, string>): Promise<TaskListItem> {
  const response = await api.post<ApiSuccess<{ task: TaskListItem }>>('/tasks', taskPayload(payload));
  return response.data.data.task;
}

export async function updateTaskRequest(
  id: string,
  payload: Record<string, string>,
): Promise<TaskListItem> {
  const response = await api.put<ApiSuccess<{ task: TaskListItem }>>(
    `/tasks/${id}`,
    taskPayload(payload),
  );
  return response.data.data.task;
}

export async function deleteTaskRequest(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export function taskStatsToCards(stats: TaskStats) {
  return [
    { label: 'Open', value: String(stats.open) },
    { label: 'Urgent', value: String(stats.urgent) },
  ];
}
