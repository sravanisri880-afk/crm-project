import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { VendorListItem, VendorListResult, VendorStats } from '../types/vendor';

function vendorPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined) {
    payload.name = form.name;
  }
  if (form.email !== undefined) {
    payload.email = form.email;
  }
  if (form.phone !== undefined) {
    payload.phone = form.phone;
  }
  if (form.status !== undefined) {
    payload.status = form.status;
  }
  return payload;
}

export async function listVendorsRequest(): Promise<VendorListResult> {
  const response = await api.get<ApiSuccess<VendorListResult>>('/vendors');
  return response.data.data;
}

export async function getVendorStatsRequest(): Promise<VendorStats> {
  const response = await api.get<ApiSuccess<{ stats: VendorStats }>>('/vendors/statistics');
  return response.data.data.stats;
}

export async function createVendorRequest(
  payload: Record<string, string>,
): Promise<VendorListItem> {
  const response = await api.post<ApiSuccess<{ vendor: VendorListItem }>>(
    '/vendors',
    vendorPayload(payload),
  );
  return response.data.data.vendor;
}

export async function updateVendorRequest(
  id: string,
  payload: Record<string, string>,
): Promise<VendorListItem> {
  const response = await api.put<ApiSuccess<{ vendor: VendorListItem }>>(
    `/vendors/${id}`,
    vendorPayload(payload),
  );
  return response.data.data.vendor;
}

export async function deleteVendorRequest(id: string): Promise<void> {
  await api.delete(`/vendors/${id}`);
}

export function vendorStatsToCards(stats: VendorStats) {
  return [{ label: 'Active vendors', value: String(stats.activeVendors) }];
}
