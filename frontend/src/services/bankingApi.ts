import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { BankingListItem, BankingListResult, BankingStats } from '../types/banking';

/** Build create/update body — matches backend Zod fields (`/api/banking`). */
function bankingPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.account !== undefined && form.account.trim() !== '') {
    payload.account = form.account.trim();
  }
  if (form.type !== undefined && form.type.trim() !== '') {
    payload.type = form.type.trim();
  }
  if (form.balance !== undefined && form.balance.trim() !== '') {
    payload.balance = form.balance.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listBankingRequest(): Promise<BankingListResult> {
  const response = await api.get<ApiSuccess<BankingListResult>>('/banking');
  return response.data.data;
}

export async function getBankingStatsRequest(): Promise<BankingStats> {
  const response = await api.get<ApiSuccess<{ stats: BankingStats }>>('/banking/statistics');
  return response.data.data.stats;
}

export async function createBankingRequest(
  payload: Record<string, string>,
): Promise<BankingListItem> {
  const response = await api.post<ApiSuccess<{ banking: BankingListItem }>>(
    '/banking',
    bankingPayload(payload),
  );
  return response.data.data.banking;
}

export async function updateBankingRequest(
  id: string,
  payload: Record<string, string>,
): Promise<BankingListItem> {
  const response = await api.put<ApiSuccess<{ banking: BankingListItem }>>(
    `/banking/${id}`,
    bankingPayload(payload),
  );
  return response.data.data.banking;
}

export async function deleteBankingRequest(id: string): Promise<void> {
  await api.delete(`/banking/${id}`);
}

export function bankingStatsToCards(stats: BankingStats) {
  return [{ label: 'Cash on hand', value: stats.cashOnHandLabel }];
}
