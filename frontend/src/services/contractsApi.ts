import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { ContractListItem, ContractListResult, ContractStats } from '../types/contract';

/** Build create/update body — matches backend Zod fields (`/api/contracts`). */
function contractPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined && form.name.trim() !== '') {
    payload.name = form.name.trim();
  }
  if (form.party !== undefined && form.party.trim() !== '') {
    payload.party = form.party.trim();
  }
  if (form.expires !== undefined && form.expires.trim() !== '') {
    payload.expires = form.expires.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listContractsRequest(): Promise<ContractListResult> {
  const response = await api.get<ApiSuccess<ContractListResult>>('/contracts');
  return response.data.data;
}

export async function getContractStatsRequest(): Promise<ContractStats> {
  const response = await api.get<ApiSuccess<{ stats: ContractStats }>>('/contracts/statistics');
  return response.data.data.stats;
}

export async function createContractRequest(
  payload: Record<string, string>,
): Promise<ContractListItem> {
  const response = await api.post<ApiSuccess<{ contract: ContractListItem }>>(
    '/contracts',
    contractPayload(payload),
  );
  return response.data.data.contract;
}

export async function updateContractRequest(
  id: string,
  payload: Record<string, string>,
): Promise<ContractListItem> {
  const response = await api.put<ApiSuccess<{ contract: ContractListItem }>>(
    `/contracts/${id}`,
    contractPayload(payload),
  );
  return response.data.data.contract;
}

export async function deleteContractRequest(id: string): Promise<void> {
  await api.delete(`/contracts/${id}`);
}

export function contractStatsToCards(stats: ContractStats) {
  return [{ label: 'Active', value: String(stats.active) }];
}
