import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { PolicyListItem, PolicyListResult, PolicyStats } from '../types/policy';

/** Build create/update body — matches backend Zod fields (`/api/policies`). */
function policyPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined && form.name.trim() !== '') {
    payload.name = form.name.trim();
  }
  if (form.owner !== undefined && form.owner.trim() !== '') {
    payload.owner = form.owner.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listPoliciesRequest(): Promise<PolicyListResult> {
  const response = await api.get<ApiSuccess<PolicyListResult>>('/policies');
  return response.data.data;
}

export async function getPolicyStatsRequest(): Promise<PolicyStats> {
  const response = await api.get<ApiSuccess<{ stats: PolicyStats }>>('/policies/statistics');
  return response.data.data.stats;
}

export async function createPolicyRequest(
  payload: Record<string, string>,
): Promise<PolicyListItem> {
  const response = await api.post<ApiSuccess<{ policy: PolicyListItem }>>(
    '/policies',
    policyPayload(payload),
  );
  return response.data.data.policy;
}

export async function updatePolicyRequest(
  id: string,
  payload: Record<string, string>,
): Promise<PolicyListItem> {
  const response = await api.put<ApiSuccess<{ policy: PolicyListItem }>>(
    `/policies/${id}`,
    policyPayload(payload),
  );
  return response.data.data.policy;
}

export async function deletePolicyRequest(id: string): Promise<void> {
  await api.delete(`/policies/${id}`);
}

export function policyStatsToCards(stats: PolicyStats) {
  return [{ label: 'Published', value: String(stats.published) }];
}
