import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type {
  MaintenanceListItem,
  MaintenanceListResult,
  MaintenanceStats,
} from '../types/maintenance';

/**
 * Build create/update body — matches backend Zod fields.
 * Display em dash for empty `vendor` is sent as '' so the API clears/stores null.
 */
function maintenancePayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.asset !== undefined && form.asset.trim() !== '') {
    payload.asset = form.asset.trim();
  }
  if (form.vendor !== undefined) {
    const trimmed = form.vendor.trim();
    payload.vendor = trimmed === '—' ? '' : trimmed;
  }
  if (form.due !== undefined && form.due.trim() !== '') {
    payload.due = form.due.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listMaintenanceRequest(): Promise<MaintenanceListResult> {
  const response = await api.get<ApiSuccess<MaintenanceListResult>>('/maintenance');
  return response.data.data;
}

export async function getMaintenanceStatsRequest(): Promise<MaintenanceStats> {
  const response = await api.get<ApiSuccess<{ stats: MaintenanceStats }>>(
    '/maintenance/statistics',
  );
  return response.data.data.stats;
}

export async function createMaintenanceRequest(
  payload: Record<string, string>,
): Promise<MaintenanceListItem> {
  const response = await api.post<ApiSuccess<{ maintenance: MaintenanceListItem }>>(
    '/maintenance',
    maintenancePayload(payload),
  );
  return response.data.data.maintenance;
}

export async function updateMaintenanceRequest(
  id: string,
  payload: Record<string, string>,
): Promise<MaintenanceListItem> {
  const response = await api.put<ApiSuccess<{ maintenance: MaintenanceListItem }>>(
    `/maintenance/${id}`,
    maintenancePayload(payload),
  );
  return response.data.data.maintenance;
}

export async function deleteMaintenanceRequest(id: string): Promise<void> {
  await api.delete(`/maintenance/${id}`);
}

export function maintenanceStatsToCards(stats: MaintenanceStats) {
  return [{ label: 'Overdue', value: String(stats.overdue) }];
}
