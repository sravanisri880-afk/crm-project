import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { CustomFieldListItem, CustomFieldListResult, CustomFieldStats } from '../types/customField';

function customFieldPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.module !== undefined) {
    payload.module = form.module;
  }
  if (form.name !== undefined) {
    payload.name = form.name;
  }
  if (form.type !== undefined) {
    payload.type = form.type;
  }
  if (form.required !== undefined) {
    payload.required = form.required;
  }
  return payload;
}

export async function listCustomFieldsRequest(): Promise<CustomFieldListResult> {
  const response = await api.get<ApiSuccess<CustomFieldListResult>>('/custom-fields');
  return response.data.data;
}

export async function getCustomFieldStatsRequest(): Promise<CustomFieldStats> {
  const response = await api.get<ApiSuccess<{ stats: CustomFieldStats }>>('/custom-fields/statistics');
  return response.data.data.stats;
}

export async function createCustomFieldRequest(
  payload: Record<string, string>,
): Promise<CustomFieldListItem> {
  const response = await api.post<ApiSuccess<{ customField: CustomFieldListItem }>>(
    '/custom-fields',
    customFieldPayload(payload),
  );
  return response.data.data.customField;
}

export async function updateCustomFieldRequest(
  id: string,
  payload: Record<string, string>,
): Promise<CustomFieldListItem> {
  const response = await api.put<ApiSuccess<{ customField: CustomFieldListItem }>>(
    `/custom-fields/${id}`,
    customFieldPayload(payload),
  );
  return response.data.data.customField;
}

export async function deleteCustomFieldRequest(id: string): Promise<void> {
  await api.delete(`/custom-fields/${id}`);
}

export function customFieldStatsToCards(stats: CustomFieldStats) {
  return [{ label: 'Defined fields', value: String(stats.definedFields) }];
}
