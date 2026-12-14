import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { InvoiceListItem, InvoiceListResult, InvoiceStats } from '../types/invoice';

/** Build create/update body — matches backend Zod fields (`/api/invoices`). */
function invoicePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.customer !== undefined && form.customer.trim() !== '') {
    payload.customer = form.customer.trim();
  }
  if (form.amount !== undefined && form.amount.trim() !== '') {
    payload.amount = form.amount.trim();
  }
  if (form.due !== undefined && form.due.trim() !== '') {
    payload.due = form.due.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listInvoicesRequest(): Promise<InvoiceListResult> {
  const response = await api.get<ApiSuccess<InvoiceListResult>>('/invoices');
  return response.data.data;
}

export async function getInvoiceStatsRequest(): Promise<InvoiceStats> {
  const response = await api.get<ApiSuccess<{ stats: InvoiceStats }>>('/invoices/statistics');
  return response.data.data.stats;
}

export async function createInvoiceRequest(
  payload: Record<string, string>,
): Promise<InvoiceListItem> {
  const response = await api.post<ApiSuccess<{ invoice: InvoiceListItem }>>(
    '/invoices',
    invoicePayload(payload),
  );
  return response.data.data.invoice;
}

export async function updateInvoiceRequest(
  id: string,
  payload: Record<string, string>,
): Promise<InvoiceListItem> {
  const response = await api.put<ApiSuccess<{ invoice: InvoiceListItem }>>(
    `/invoices/${id}`,
    invoicePayload(payload),
  );
  return response.data.data.invoice;
}

export async function deleteInvoiceRequest(id: string): Promise<void> {
  await api.delete(`/invoices/${id}`);
}

export function invoiceStatsToCards(stats: InvoiceStats) {
  return [
    { label: 'Outstanding', value: stats.outstandingLabel },
    { label: 'Overdue', value: stats.overdueLabel },
  ];
}
