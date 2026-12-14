import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { AssetListItem, AssetListResult, AssetStats } from '../types/asset';

/** Build create/update body — matches backend Zod fields (excludes read-only `assignee`). */
function assetPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined && form.name.trim() !== '') {
    payload.name = form.name.trim();
  }
  if (form.type !== undefined && form.type.trim() !== '') {
    payload.type = form.type.trim();
  }
  if (form.serial !== undefined && form.serial.trim() !== '') {
    payload.serial = form.serial.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listAssetsRequest(): Promise<AssetListResult> {
  const response = await api.get<ApiSuccess<AssetListResult>>('/assets');
  return response.data.data;
}

export async function getAssetStatsRequest(): Promise<AssetStats> {
  const response = await api.get<ApiSuccess<{ stats: AssetStats }>>('/assets/statistics');
  return response.data.data.stats;
}

export async function createAssetRequest(payload: Record<string, string>): Promise<AssetListItem> {
  const response = await api.post<ApiSuccess<{ asset: AssetListItem }>>(
    '/assets',
    assetPayload(payload),
  );
  return response.data.data.asset;
}

export async function updateAssetRequest(
  id: string,
  payload: Record<string, string>,
): Promise<AssetListItem> {
  const response = await api.put<ApiSuccess<{ asset: AssetListItem }>>(
    `/assets/${id}`,
    assetPayload(payload),
  );
  return response.data.data.asset;
}

export async function deleteAssetRequest(id: string): Promise<void> {
  await api.delete(`/assets/${id}`);
}

export function assetStatsToCards(stats: AssetStats) {
  return [{ label: 'Assigned', value: stats.assigned }];
}
