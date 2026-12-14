import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { SalarySlipListItem, SalarySlipListResult, SalarySlipStats } from '../types/salarySlip';

function salarySlipPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.employee !== undefined) {
    payload.employee = form.employee;
  }
  if (form.period !== undefined) {
    payload.period = form.period;
  }
  if (form.net !== undefined) {
    payload.net = form.net;
  }
  if (form.gross !== undefined && form.gross.trim() !== '') {
    payload.gross = form.gross;
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status;
  }
  return payload;
}

export async function listSalarySlipsRequest(): Promise<SalarySlipListResult> {
  const response = await api.get<ApiSuccess<SalarySlipListResult>>('/salary-slips');
  return response.data.data;
}

export async function getSalarySlipStatsRequest(): Promise<SalarySlipStats> {
  const response = await api.get<ApiSuccess<{ stats: SalarySlipStats }>>('/salary-slips/statistics');
  return response.data.data.stats;
}

export async function createSalarySlipRequest(
  payload: Record<string, string>,
): Promise<SalarySlipListItem> {
  const response = await api.post<ApiSuccess<{ salarySlip: SalarySlipListItem }>>(
    '/salary-slips',
    salarySlipPayload(payload),
  );
  return response.data.data.salarySlip;
}

export async function updateSalarySlipRequest(
  id: string,
  payload: Record<string, string>,
): Promise<SalarySlipListItem> {
  const response = await api.put<ApiSuccess<{ salarySlip: SalarySlipListItem }>>(
    `/salary-slips/${id}`,
    salarySlipPayload(payload),
  );
  return response.data.data.salarySlip;
}

export async function deleteSalarySlipRequest(id: string): Promise<void> {
  await api.delete(`/salary-slips/${id}`);
}

export function salarySlipStatsToCards(stats: SalarySlipStats) {
  return [{ label: 'Generated', value: String(stats.generated) }];
}
