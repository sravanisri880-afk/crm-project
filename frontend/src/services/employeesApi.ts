import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { EmployeeCreateResult, EmployeeListItem, EmployeeListResult, EmployeeStats } from '../types/employee';

function employeePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined) {
    payload.name = form.name;
  }
  if (form.designation !== undefined) {
    payload.designation = form.designation;
  }
  if (form.department !== undefined) {
    payload.department = form.department;
  }
  if (form.phone !== undefined) {
    payload.phone = form.phone;
  }
  if (form.email !== undefined) {
    payload.email = form.email;
  }
  if (form.role !== undefined) {
    payload.role = form.role;
  }
  if (form.status !== undefined) {
    payload.status = form.status;
  }
  return payload;
}

export async function listEmployeesRequest(): Promise<EmployeeListResult> {
  const response = await api.get<ApiSuccess<EmployeeListResult>>('/employees');
  return response.data.data;
}

export async function getEmployeeStatsRequest(): Promise<EmployeeStats> {
  const response = await api.get<ApiSuccess<{ stats: EmployeeStats }>>('/employees/statistics');
  return response.data.data.stats;
}

export async function createEmployeeRequest(
  payload: Record<string, string>,
): Promise<EmployeeCreateResult> {
  const response = await api.post<ApiSuccess<EmployeeCreateResult>>(
    '/employees',
    employeePayload(payload),
  );
  return response.data.data;
}

export async function updateEmployeeRequest(
  id: string,
  payload: Record<string, string>,
): Promise<EmployeeListItem> {
  const response = await api.put<ApiSuccess<{ employee: EmployeeListItem }>>(
    `/employees/${id}`,
    employeePayload(payload),
  );
  return response.data.data.employee;
}

export async function deleteEmployeeRequest(id: string): Promise<void> {
  await api.delete(`/employees/${id}`);
}

export function employeeStatsToCards(stats: EmployeeStats) {
  return [
    { label: 'Total employees', value: String(stats.totalEmployees) },
    { label: 'Engineering', value: String(stats.engineering) },
    { label: 'Active', value: String(stats.active) },
  ];
}
