import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { DepartmentListItem, DepartmentListResult, DepartmentStats } from '../types/department';

function departmentPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined) {
    payload.name = form.name;
  }
  if (form.head !== undefined) {
    payload.head = form.head;
  }
  if (form.budget !== undefined) {
    payload.budget = form.budget;
  }
  return payload;
}

export async function listDepartmentsRequest(): Promise<DepartmentListResult> {
  const response = await api.get<ApiSuccess<DepartmentListResult>>('/departments');
  return response.data.data;
}

export async function getDepartmentStatsRequest(): Promise<DepartmentStats> {
  const response = await api.get<ApiSuccess<{ stats: DepartmentStats }>>('/departments/statistics');
  return response.data.data.stats;
}

export async function createDepartmentRequest(
  payload: Record<string, string>,
): Promise<DepartmentListItem> {
  const response = await api.post<ApiSuccess<{ department: DepartmentListItem }>>(
    '/departments',
    departmentPayload(payload),
  );
  return response.data.data.department;
}

export async function updateDepartmentRequest(
  id: string,
  payload: Record<string, string>,
): Promise<DepartmentListItem> {
  const response = await api.put<ApiSuccess<{ department: DepartmentListItem }>>(
    `/departments/${id}`,
    departmentPayload(payload),
  );
  return response.data.data.department;
}

export async function deleteDepartmentRequest(id: string): Promise<void> {
  await api.delete(`/departments/${id}`);
}

export function departmentStatsToCards(stats: DepartmentStats) {
  return [{ label: 'Headcount', value: String(stats.headcount) }];
}
