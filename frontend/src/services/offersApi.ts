import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { OfferListItem, OfferListResult, OfferStats } from '../types/offer';

/** Build create/update body — matches backend Zod fields (`/api/offers`). */
function offerPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined && form.name.trim() !== '') {
    payload.name = form.name.trim();
  }
  if (form.customer !== undefined && form.customer.trim() !== '') {
    payload.customer = form.customer.trim();
  }
  if (form.amount !== undefined && form.amount.trim() !== '') {
    payload.amount = form.amount.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listOffersRequest(): Promise<OfferListResult> {
  const response = await api.get<ApiSuccess<OfferListResult>>('/offers');
  return response.data.data;
}

export async function getOfferStatsRequest(): Promise<OfferStats> {
  const response = await api.get<ApiSuccess<{ stats: OfferStats }>>('/offers/statistics');
  return response.data.data.stats;
}

export async function createOfferRequest(payload: Record<string, string>): Promise<OfferListItem> {
  const response = await api.post<ApiSuccess<{ offer: OfferListItem }>>(
    '/offers',
    offerPayload(payload),
  );
  return response.data.data.offer;
}

export async function updateOfferRequest(
  id: string,
  payload: Record<string, string>,
): Promise<OfferListItem> {
  const response = await api.put<ApiSuccess<{ offer: OfferListItem }>>(
    `/offers/${id}`,
    offerPayload(payload),
  );
  return response.data.data.offer;
}

export async function deleteOfferRequest(id: string): Promise<void> {
  await api.delete(`/offers/${id}`);
}

export function offerStatsToCards(stats: OfferStats) {
  return [{ label: 'In flight', value: String(stats.inFlight) }];
}
