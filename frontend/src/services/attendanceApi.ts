import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { AttendanceListItem, AttendanceListResult, AttendanceStats } from '../types/attendance';

function attendancePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.employee !== undefined) {
    payload.employee = form.employee;
  }
  if (form.date !== undefined) {
    payload.date = form.date;
  }
  if (form.in !== undefined) {
    payload.in = form.in;
  }
  if (form.out !== undefined) {
    payload.out = form.out;
  }
  if (form.status !== undefined) {
    payload.status = form.status;
  }
  return payload;
}

export async function listAttendanceRequest(): Promise<AttendanceListResult> {
  const response = await api.get<ApiSuccess<AttendanceListResult>>('/attendance');
  return response.data.data;
}

export async function getAttendanceStatsRequest(): Promise<AttendanceStats> {
  const response = await api.get<ApiSuccess<{ stats: AttendanceStats }>>('/attendance/statistics');
  return response.data.data.stats;
}

export async function createAttendanceRequest(
  payload: Record<string, string>,
): Promise<AttendanceListItem> {
  const response = await api.post<ApiSuccess<{ attendance: AttendanceListItem }>>(
    '/attendance',
    attendancePayload(payload),
  );
  return response.data.data.attendance;
}

export async function updateAttendanceRequest(
  id: string,
  payload: Record<string, string>,
): Promise<AttendanceListItem> {
  const response = await api.put<ApiSuccess<{ attendance: AttendanceListItem }>>(
    `/attendance/${id}`,
    attendancePayload(payload),
  );
  return response.data.data.attendance;
}

export async function deleteAttendanceRequest(id: string): Promise<void> {
  await api.delete(`/attendance/${id}`);
}

export function attendanceStatsToCards(stats: AttendanceStats) {
  return [{ label: 'Present today', value: stats.presentTodayLabel }];
}
