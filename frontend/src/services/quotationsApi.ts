import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { QuotationListItem, QuotationListResult, QuotationStats } from '../types/quotation';

export async function listQuotationsRequest(): Promise<QuotationListResult> {
  const response = await api.get<ApiSuccess<QuotationListResult>>('/quotations');
  return response.data.data;
}

export async function getQuotationStatsRequest(): Promise<QuotationStats> {
  const response = await api.get<ApiSuccess<{ stats: QuotationStats }>>('/quotations/statistics');
  return response.data.data.stats;
}

export async function createQuotationRequest(
  payload: Record<string, string>,
): Promise<QuotationListItem> {
  const response = await api.post<ApiSuccess<{ quotation: QuotationListItem }>>(
    '/quotations',
    payload,
  );
  return response.data.data.quotation;
}

export async function updateQuotationRequest(
  id: string,
  payload: Record<string, string>,
): Promise<QuotationListItem> {
  const response = await api.put<ApiSuccess<{ quotation: QuotationListItem }>>(
    `/quotations/${id}`,
    payload,
  );
  return response.data.data.quotation;
}

export async function deleteQuotationRequest(id: string): Promise<void> {
  await api.delete(`/quotations/${id}`);
}

export function quotationStatsToCards(stats: QuotationStats) {
  return [
    { label: 'Awaiting response', value: String(stats.awaitingResponse) },
    { label: 'Accepted YTD', value: stats.acceptedYtdLabel },
  ];
}
