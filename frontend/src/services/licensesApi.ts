import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { LicenseListItem, LicenseListResult, LicenseStats } from '../types/license';

/** Build create/update body — matches backend Zod fields (`/api/licenses`). */
function licensePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined && form.name.trim() !== '') {
    payload.name = form.name.trim();
  }
  if (form.seats !== undefined && form.seats.trim() !== '') {
    payload.seats = form.seats.trim();
  }
  if (form.used !== undefined && form.used.trim() !== '') {
    payload.used = form.used.trim();
  }
  if (form.renews !== undefined && form.renews.trim() !== '') {
    payload.renews = form.renews.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listLicensesRequest(): Promise<LicenseListResult> {
  const response = await api.get<ApiSuccess<LicenseListResult>>('/licenses');
  return response.data.data;
}

export async function getLicenseStatsRequest(): Promise<LicenseStats> {
  const response = await api.get<ApiSuccess<{ stats: LicenseStats }>>('/licenses/statistics');
  return response.data.data.stats;
}

export async function createLicenseRequest(
  payload: Record<string, string>,
): Promise<LicenseListItem> {
  const response = await api.post<ApiSuccess<{ license: LicenseListItem }>>(
    '/licenses',
    licensePayload(payload),
  );
  return response.data.data.license;
}

export async function updateLicenseRequest(
  id: string,
  payload: Record<string, string>,
): Promise<LicenseListItem> {
  const response = await api.put<ApiSuccess<{ license: LicenseListItem }>>(
    `/licenses/${id}`,
    licensePayload(payload),
  );
  return response.data.data.license;
}

export async function deleteLicenseRequest(id: string): Promise<void> {
  await api.delete(`/licenses/${id}`);
}

export function licenseStatsToCards(stats: LicenseStats) {
  return [{ label: 'Seat utilization', value: stats.seatUtilizationLabel }];
}
