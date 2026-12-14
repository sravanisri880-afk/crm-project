import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type {
  AssetAssignmentListItem,
  AssetAssignmentListResult,
  AssetAssignmentStats,
} from '../types/assetAssignment';

/**
 * Build create/update body — matches backend Zod fields.
 * Display em dash for empty `until` is sent as '' so the API clears/stores null.
 */
function assetAssignmentPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.asset !== undefined && form.asset.trim() !== '') {
    payload.asset = form.asset.trim();
  }
  if (form.employee !== undefined && form.employee.trim() !== '') {
    payload.employee = form.employee.trim();
  }
  if (form.from !== undefined && form.from.trim() !== '') {
    payload.from = form.from.trim();
  }
  if (form.until !== undefined) {
    const trimmed = form.until.trim();
    payload.until = trimmed === '—' ? '' : trimmed;
  }
  return payload;
}

export async function listAssetAssignmentsRequest(): Promise<AssetAssignmentListResult> {
  const response = await api.get<ApiSuccess<AssetAssignmentListResult>>('/asset-assignments');
  return response.data.data;
}

export async function getAssetAssignmentStatsRequest(): Promise<AssetAssignmentStats> {
  const response = await api.get<ApiSuccess<{ stats: AssetAssignmentStats }>>(
    '/asset-assignments/statistics',
  );
  return response.data.data.stats;
}

export async function createAssetAssignmentRequest(
  payload: Record<string, string>,
): Promise<AssetAssignmentListItem> {
  const response = await api.post<ApiSuccess<{ assetAssignment: AssetAssignmentListItem }>>(
    '/asset-assignments',
    assetAssignmentPayload(payload),
  );
  return response.data.data.assetAssignment;
}

export async function updateAssetAssignmentRequest(
  id: string,
  payload: Record<string, string>,
): Promise<AssetAssignmentListItem> {
  const response = await api.put<ApiSuccess<{ assetAssignment: AssetAssignmentListItem }>>(
    `/asset-assignments/${id}`,
    assetAssignmentPayload(payload),
  );
  return response.data.data.assetAssignment;
}

export async function deleteAssetAssignmentRequest(id: string): Promise<void> {
  await api.delete(`/asset-assignments/${id}`);
}

export function assetAssignmentStatsToCards(stats: AssetAssignmentStats) {
  return [{ label: 'Active loans', value: String(stats.activeLoans) }];
}
