import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { TimesheetListItem, TimesheetListResult, TimesheetStats } from '../types/timesheet';

function timesheetPayload(form: Record<string, string>): Record<string, string | number> {
  const payload: Record<string, string | number> = {};
  if (form.employee !== undefined && form.employee.trim() !== '') {
    payload.employee = form.employee.trim();
  }
  if (form.project !== undefined && form.project.trim() !== '') {
    payload.project = form.project.trim();
  }
  if (form.date !== undefined && form.date.trim() !== '') {
    payload.date = form.date.trim();
  }
  if (form.hours !== undefined && form.hours.trim() !== '') {
    payload.hours = Number(form.hours);
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listTimesheetsRequest(): Promise<TimesheetListResult> {
  const response = await api.get<ApiSuccess<TimesheetListResult>>('/timesheets');
  return response.data.data;
}

export async function getTimesheetStatsRequest(): Promise<TimesheetStats> {
  const response = await api.get<ApiSuccess<{ stats: TimesheetStats }>>('/timesheets/statistics');
  return response.data.data.stats;
}

export async function createTimesheetRequest(
  payload: Record<string, string>,
): Promise<TimesheetListItem> {
  const response = await api.post<ApiSuccess<{ timesheet: TimesheetListItem }>>(
    '/timesheets',
    timesheetPayload(payload),
  );
  return response.data.data.timesheet;
}

export async function updateTimesheetRequest(
  id: string,
  payload: Record<string, string>,
): Promise<TimesheetListItem> {
  const response = await api.put<ApiSuccess<{ timesheet: TimesheetListItem }>>(
    `/timesheets/${id}`,
    timesheetPayload(payload),
  );
  return response.data.data.timesheet;
}

export async function deleteTimesheetRequest(id: string): Promise<void> {
  await api.delete(`/timesheets/${id}`);
}

export function timesheetStatsToCards(stats: TimesheetStats) {
  return [{ label: 'Hours this week', value: String(stats.hoursThisWeek) }];
}
