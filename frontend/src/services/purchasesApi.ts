import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { PurchaseListItem, PurchaseListResult, PurchaseStats } from '../types/purchase';

/** Build create/update body — matches backend Zod fields (`/api/purchases`). */
function purchasePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.vendor !== undefined && form.vendor.trim() !== '') {
    payload.vendor = form.vendor.trim();
  }
  if (form.item !== undefined && form.item.trim() !== '') {
    payload.item = form.item.trim();
  }
  if (form.amount !== undefined && form.amount.trim() !== '') {
    payload.amount = form.amount.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listPurchasesRequest(): Promise<PurchaseListResult> {
  const response = await api.get<ApiSuccess<PurchaseListResult>>('/purchases');
  return response.data.data;
}

export async function getPurchaseStatsRequest(): Promise<PurchaseStats> {
  const response = await api.get<ApiSuccess<{ stats: PurchaseStats }>>('/purchases/statistics');
  return response.data.data.stats;
}

export async function createPurchaseRequest(
  payload: Record<string, string>,
): Promise<PurchaseListItem> {
  const response = await api.post<ApiSuccess<{ purchase: PurchaseListItem }>>(
    '/purchases',
    purchasePayload(payload),
  );
  return response.data.data.purchase;
}

export async function updatePurchaseRequest(
  id: string,
  payload: Record<string, string>,
): Promise<PurchaseListItem> {
  const response = await api.put<ApiSuccess<{ purchase: PurchaseListItem }>>(
    `/purchases/${id}`,
    purchasePayload(payload),
  );
  return response.data.data.purchase;
}

export async function deletePurchaseRequest(id: string): Promise<void> {
  await api.delete(`/purchases/${id}`);
}

export function purchaseStatsToCards(stats: PurchaseStats) {
  return [{ label: 'Pending approval', value: String(stats.pendingApproval) }];
}
