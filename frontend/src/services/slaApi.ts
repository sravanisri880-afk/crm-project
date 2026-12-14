import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { SlaListResult, SlaPolicyListItem, SlaStats } from '../types/sla';

/** Normalize hours input to `N Hours` for the API. */
function toHoursPayload(value: string): string {
  const trimmed = value.trim();
  const match = /^([1-9]\d*)/.exec(trimmed);
  if (!match) {
    return trimmed;
  }
  return `${match[1]} Hours`;
}

/**
 * Build create/update body — matches backend Zod fields.
 * Compliance is computed from priority on the server.
 */
function slaPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.name !== undefined && form.name.trim() !== '') {
    payload.name = form.name.trim();
  }
  if (form.project !== undefined && form.project.trim() !== '') {
    payload.project = form.project.trim();
  }
  if (form.priority !== undefined && form.priority.trim() !== '') {
    payload.priority = form.priority.trim();
  }
  if (form.firstResponse !== undefined && form.firstResponse.trim() !== '') {
    payload.firstResponse = toHoursPayload(form.firstResponse);
  }
  if (form.resolution !== undefined && form.resolution.trim() !== '') {
    payload.resolution = toHoursPayload(form.resolution);
  }
  return payload;
}

export async function listSlaPoliciesRequest(): Promise<SlaListResult> {
  const response = await api.get<ApiSuccess<SlaListResult>>('/sla');
  return response.data.data;
}

export async function getSlaStatsRequest(): Promise<SlaStats> {
  const response = await api.get<ApiSuccess<{ stats: SlaStats }>>('/sla/statistics');
  return response.data.data.stats;
}

export async function listSlaTicketOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ tickets: string[] }>>('/sla/ticket-options');
  return response.data.data.tickets;
}

export async function listSlaProjectOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ projects: string[] }>>('/sla/project-options');
  return response.data.data.projects;
}

export async function createSlaPolicyRequest(
  payload: Record<string, string>,
): Promise<SlaPolicyListItem> {
  const response = await api.post<ApiSuccess<{ slaPolicy: SlaPolicyListItem }>>(
    '/sla',
    slaPayload(payload),
  );
  return response.data.data.slaPolicy;
}

export async function updateSlaPolicyRequest(
  id: string,
  payload: Record<string, string>,
): Promise<SlaPolicyListItem> {
  const response = await api.put<ApiSuccess<{ slaPolicy: SlaPolicyListItem }>>(
    `/sla/${id}`,
    slaPayload(payload),
  );
  return response.data.data.slaPolicy;
}

export async function deleteSlaPolicyRequest(id: string): Promise<void> {
  await api.delete(`/sla/${id}`);
}

export function slaStatsToCards(stats: SlaStats) {
  return [{ label: 'Avg compliance', value: stats.avgCompliance || '—' }];
}

/** Strip `Hours` / `h` suffix for number inputs. */
export function hoursFieldInputValue(value: string | undefined): string {
  if (!value) {
    return '';
  }
  const match = /^([1-9]\d*)/.exec(String(value).trim());
  return match ? match[1] : '';
}
