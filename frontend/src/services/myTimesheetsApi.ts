import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type {
  MyTimesheetEntryContext,
  MyTimesheetListItem,
  MyTimesheetListResult,
  MyTimesheetStats,
  MyTimesheetWeekApprovalItem,
  MyTimesheetWeekApprovalListResult,
  MyTimesheetWeekApprovalStatusFilter,
} from '../types/myTimesheet';

function myTimesheetPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.project !== undefined && form.project.trim() !== '') {
    payload.project = form.project.trim();
  }
  if (form.date !== undefined && form.date.trim() !== '') {
    payload.date = form.date.trim();
  }
  if (form.login !== undefined && form.login.trim() !== '') {
    payload.login = form.login.trim();
  }
  if (form.logout !== undefined && form.logout.trim() !== '') {
    payload.logout = form.logout.trim();
  }
  return payload;
}

export interface MyTimesheetListParams {
  statusGroup?: 'pending' | 'approved';
  date?: string;
  from?: string;
  to?: string;
  page?: number;
  /** Backend max is 100 today; preferred long-term is from/to date range. */
  limit?: number;
}

export async function listMyTimesheetsRequest(
  params?: MyTimesheetListParams,
): Promise<MyTimesheetListResult> {
  const query: Record<string, string | number> = {};
  if (params?.statusGroup) {
    query.statusGroup = params.statusGroup;
  }
  if (params?.date) {
    query.date = params.date;
  }
  if (params?.from) {
    query.from = params.from;
  }
  if (params?.to) {
    query.to = params.to;
  }
  if (params?.page) {
    query.page = params.page;
  }
  if (params?.limit) {
    query.limit = params.limit;
  }

  const response = await api.get<ApiSuccess<MyTimesheetListResult>>('/my-timesheets', {
    params: Object.keys(query).length > 0 ? query : undefined,
  });
  return response.data.data;
}

export interface MyTimesheetApprovalsParams {
  from?: string;
  to?: string;
  employeeId?: string;
  project?: string;
  status?: MyTimesheetWeekApprovalStatusFilter;
  page?: number;
  limit?: number;
}

export async function listMyTimesheetWeekApprovalsRequest(
  params?: MyTimesheetApprovalsParams,
): Promise<MyTimesheetWeekApprovalListResult> {
  const query: Record<string, string | number> = {};
  if (params?.from) {
    query.from = params.from;
  }
  if (params?.to) {
    query.to = params.to;
  }
  if (params?.employeeId) {
    query.employeeId = params.employeeId;
  }
  if (params?.project) {
    query.project = params.project;
  }
  if (params?.status) {
    query.status = params.status;
  }
  if (params?.page) {
    query.page = params.page;
  }
  if (params?.limit) {
    query.limit = params.limit;
  }

  const response = await api.get<ApiSuccess<MyTimesheetWeekApprovalListResult>>(
    '/my-timesheets/approvals',
    { params: Object.keys(query).length > 0 ? query : undefined },
  );
  return response.data.data;
}

export interface MyTimesheetWeekActionPayload {
  employeeId: string;
  projectId: string;
  from: string;
  to: string;
}

export async function approveMyTimesheetWeekRequest(
  payload: MyTimesheetWeekActionPayload,
): Promise<MyTimesheetWeekApprovalItem> {
  const response = await api.post<ApiSuccess<{ approval: MyTimesheetWeekApprovalItem }>>(
    '/my-timesheets/approvals/approve-week',
    payload,
  );
  return response.data.data.approval;
}

export async function revertMyTimesheetWeekRequest(
  payload: MyTimesheetWeekActionPayload,
): Promise<void> {
  await api.post('/my-timesheets/approvals/revert-week', payload);
}

export async function getMyTimesheetStatsRequest(): Promise<MyTimesheetStats> {
  const response = await api.get<ApiSuccess<{ stats: MyTimesheetStats }>>(
    '/my-timesheets/statistics',
  );
  return response.data.data.stats;
}

export async function getMyTimesheetEntryContextRequest(): Promise<MyTimesheetEntryContext> {
  const response = await api.get<ApiSuccess<{ context: MyTimesheetEntryContext }>>(
    '/my-timesheets/entry-context',
  );
  return response.data.data.context;
}

export async function listMyTimesheetProjectOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ projects: string[] }>>(
    '/my-timesheets/project-options',
  );
  return response.data.data.projects;
}

export async function createMyTimesheetRequest(
  payload: Record<string, string>,
): Promise<MyTimesheetListItem> {
  const response = await api.post<ApiSuccess<{ myTimesheet: MyTimesheetListItem }>>(
    '/my-timesheets',
    myTimesheetPayload(payload),
  );
  return response.data.data.myTimesheet;
}

export async function updateMyTimesheetRequest(
  id: string,
  payload: Record<string, string>,
): Promise<MyTimesheetListItem> {
  const response = await api.put<ApiSuccess<{ myTimesheet: MyTimesheetListItem }>>(
    `/my-timesheets/${id}`,
    myTimesheetPayload(payload),
  );
  return response.data.data.myTimesheet;
}

export async function submitMyTimesheetRequest(
  id: string,
): Promise<MyTimesheetListItem> {
  const response = await api.post<ApiSuccess<{ myTimesheet: MyTimesheetListItem }>>(
    `/my-timesheets/${id}/submit`,
  );
  return response.data.data.myTimesheet;
}

export async function deleteMyTimesheetRequest(id: string): Promise<void> {
  await api.delete(`/my-timesheets/${id}`);
}

export async function approveMyTimesheetRequest(id: string): Promise<MyTimesheetListItem> {
  const response = await api.post<ApiSuccess<{ myTimesheet: MyTimesheetListItem }>>(
    `/my-timesheets/${id}/approve`,
  );
  return response.data.data.myTimesheet;
}

export async function revertMyTimesheetRequest(id: string): Promise<void> {
  await api.post(`/my-timesheets/${id}/revert`);
}

export function myTimesheetStatsToCards(stats: MyTimesheetStats) {
  return [{ label: 'Hours logged', value: String(stats.hoursThisWeek) }];
}
