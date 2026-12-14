import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { PayrollListItem, PayrollListResult, PayrollStats } from '../types/payroll';

function payrollPayload(form: Record<string, string>): Record<string, string | number> {
  const payload: Record<string, string | number> = {};
  if (form.period !== undefined) {
    payload.period = form.period;
  }
  if (form.employees !== undefined && form.employees.trim() !== '') {
    payload.employees = Number(form.employees);
  }
  if (form.gross !== undefined) {
    payload.gross = form.gross;
  }
  if (form.net !== undefined && form.net.trim() !== '') {
    payload.net = form.net;
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status;
  }
  return payload;
}

export async function listPayrollRequest(): Promise<PayrollListResult> {
  const response = await api.get<ApiSuccess<PayrollListResult>>('/payroll');
  return response.data.data;
}

export async function getPayrollStatsRequest(): Promise<PayrollStats> {
  const response = await api.get<ApiSuccess<{ stats: PayrollStats }>>('/payroll/statistics');
  return response.data.data.stats;
}

export async function createPayrollRequest(
  payload: Record<string, string>,
): Promise<PayrollListItem> {
  const response = await api.post<ApiSuccess<{ payrollRun: PayrollListItem }>>(
    '/payroll',
    payrollPayload(payload),
  );
  return response.data.data.payrollRun;
}

export async function updatePayrollRequest(
  id: string,
  payload: Record<string, string>,
): Promise<PayrollListItem> {
  const response = await api.put<ApiSuccess<{ payrollRun: PayrollListItem }>>(
    `/payroll/${id}`,
    payrollPayload(payload),
  );
  return response.data.data.payrollRun;
}

export async function deletePayrollRequest(id: string): Promise<void> {
  await api.delete(`/payroll/${id}`);
}

export function payrollStatsToCards(stats: PayrollStats) {
  return [{ label: `${stats.month} net`, value: stats.currentMonthNetLabel }];
}
