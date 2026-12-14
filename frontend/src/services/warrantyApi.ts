import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { WarrantyListItem, WarrantyListResult, WarrantyStats } from '../types/warranty';

/**
 * Build create/update body — matches backend Zod fields (`/api/warranty`).
 * Display em dash for empty `vendor` is sent as '' so the API clears/stores null.
 */
function warrantyPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.asset !== undefined && form.asset.trim() !== '') {
    payload.asset = form.asset.trim();
  }
  if (form.vendor !== undefined) {
    const trimmed = form.vendor.trim();
    payload.vendor = trimmed === '—' ? '' : trimmed;
  }
  if (form.expires !== undefined && form.expires.trim() !== '') {
    payload.expires = form.expires.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listWarrantyRequest(): Promise<WarrantyListResult> {
  const response = await api.get<ApiSuccess<WarrantyListResult>>('/warranty');
  return response.data.data;
}

export async function getWarrantyStatsRequest(): Promise<WarrantyStats> {
  const response = await api.get<ApiSuccess<{ stats: WarrantyStats }>>('/warranty/statistics');
  return response.data.data.stats;
}

export async function createWarrantyRequest(
  payload: Record<string, string>,
): Promise<WarrantyListItem> {
  const response = await api.post<ApiSuccess<{ warranty: WarrantyListItem }>>(
    '/warranty',
    warrantyPayload(payload),
  );
  return response.data.data.warranty;
}

export async function updateWarrantyRequest(
  id: string,
  payload: Record<string, string>,
): Promise<WarrantyListItem> {
  const response = await api.put<ApiSuccess<{ warranty: WarrantyListItem }>>(
    `/warranty/${id}`,
    warrantyPayload(payload),
  );
  return response.data.data.warranty;
}

export async function deleteWarrantyRequest(id: string): Promise<void> {
  await api.delete(`/warranty/${id}`);
}

export function warrantyStatsToCards(stats: WarrantyStats) {
  return [{ label: 'Expiring soon', value: String(stats.expiringSoon) }];
}
