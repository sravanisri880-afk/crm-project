import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import { startOfWeekMonday, toIsoDateLocal } from '../utils/timesheetWeek';
import type {
  TaskAssignmentListItem,
  TaskAssignmentListResult,
  TaskAssignmentStats,
} from '../types/taskAssignment';

function taskAssignmentPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.task !== undefined && form.task.trim() !== '') {
    payload.task = form.task.trim();
  }
  if (form.assignee !== undefined && form.assignee.trim() !== '') {
    payload.assignee = form.assignee.trim();
  }
  if (form.role !== undefined && form.role.trim() !== '') {
    payload.role = form.role.trim();
  }
  if (form.allocated !== undefined && form.allocated.trim() !== '') {
    payload.allocated = form.allocated.trim();
  }
  if (form.week !== undefined && form.week.trim() !== '') {
    payload.week = form.week.trim();
  } else {
    payload.week = toIsoDateLocal(startOfWeekMonday(new Date()));
  }
  return payload;
}

export async function listTaskAssignmentsRequest(): Promise<TaskAssignmentListResult> {
  const response = await api.get<ApiSuccess<TaskAssignmentListResult>>('/task-assignments');
  return response.data.data;
}

export async function listTaskAssignmentAssigneeOptionsRequest(): Promise<
  Array<{ name: string; role: string }>
> {
  const response = await api.get<
    ApiSuccess<{ assignees: Array<{ name: string; role: string }> }>
  >('/task-assignments/assignee-options');
  return response.data.data.assignees;
}

export async function getTaskAssignmentStatsRequest(): Promise<TaskAssignmentStats> {
  const response = await api.get<ApiSuccess<{ stats: TaskAssignmentStats }>>(
    '/task-assignments/statistics',
  );
  return response.data.data.stats;
}

export async function createTaskAssignmentRequest(
  payload: Record<string, string>,
): Promise<TaskAssignmentListItem> {
  const response = await api.post<ApiSuccess<{ taskAssignment: TaskAssignmentListItem }>>(
    '/task-assignments',
    taskAssignmentPayload(payload),
  );
  return response.data.data.taskAssignment;
}

export async function updateTaskAssignmentRequest(
  id: string,
  payload: Record<string, string>,
): Promise<TaskAssignmentListItem> {
  const response = await api.put<ApiSuccess<{ taskAssignment: TaskAssignmentListItem }>>(
    `/task-assignments/${id}`,
    taskAssignmentPayload(payload),
  );
  return response.data.data.taskAssignment;
}

export async function deleteTaskAssignmentRequest(id: string): Promise<void> {
  await api.delete(`/task-assignments/${id}`);
}

export function taskAssignmentStatsToCards(stats: TaskAssignmentStats) {
  return [{ label: 'Hours this week', value: `${stats.hoursThisWeek}h` }];
}
