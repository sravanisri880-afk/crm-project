import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { PaymentListItem, PaymentListResult, PaymentStats } from '../types/payment';

/** Build create/update body — matches backend Zod fields (`/api/payments`). */
function paymentPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.party !== undefined && form.party.trim() !== '') {
    payload.party = form.party.trim();
  }
  if (form.type !== undefined && form.type.trim() !== '') {
    payload.type = form.type.trim();
  }
  if (form.amount !== undefined && form.amount.trim() !== '') {
    payload.amount = form.amount.trim();
  }
  if (form.method !== undefined && form.method.trim() !== '') {
    payload.method = form.method.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listPaymentsRequest(): Promise<PaymentListResult> {
  const response = await api.get<ApiSuccess<PaymentListResult>>('/payments');
  return response.data.data;
}

export async function getPaymentStatsRequest(): Promise<PaymentStats> {
  const response = await api.get<ApiSuccess<{ stats: PaymentStats }>>('/payments/statistics');
  return response.data.data.stats;
}

export async function createPaymentRequest(
  payload: Record<string, string>,
): Promise<PaymentListItem> {
  const response = await api.post<ApiSuccess<{ payment: PaymentListItem }>>(
    '/payments',
    paymentPayload(payload),
  );
  return response.data.data.payment;
}

export async function updatePaymentRequest(
  id: string,
  payload: Record<string, string>,
): Promise<PaymentListItem> {
  const response = await api.put<ApiSuccess<{ payment: PaymentListItem }>>(
    `/payments/${id}`,
    paymentPayload(payload),
  );
  return response.data.data.payment;
}

export async function deletePaymentRequest(id: string): Promise<void> {
  await api.delete(`/payments/${id}`);
}

export function paymentStatsToCards(stats: PaymentStats) {
  return [{ label: 'Completed today', value: stats.completedTodayLabel }];
}
