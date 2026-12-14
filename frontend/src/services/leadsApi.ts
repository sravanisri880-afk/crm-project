import axios from 'axios';
import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { LeadListItem, LeadListResult, LeadStats } from '../types/lead';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim() !== '') {
      return message;
    }
  }
  return fallback;
}

export async function listLeadsRequest(): Promise<LeadListResult> {
  const response = await api.get<ApiSuccess<LeadListResult>>('/leads');
  return response.data.data;
}

export async function listLeadCustomerOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ customers: string[] }>>('/leads/customer-options');
  return response.data.data.customers;
}

export async function createLeadRequest(payload: Record<string, string>): Promise<LeadListItem> {
  const response = await api.post<ApiSuccess<{ lead: LeadListItem }>>('/leads', payload);
  return response.data.data.lead;
}

export async function updateLeadRequest(
  id: string,
  payload: Record<string, string>,
): Promise<LeadListItem> {
  const response = await api.put<ApiSuccess<{ lead: LeadListItem }>>(`/leads/${id}`, payload);
  return response.data.data.lead;
}

export async function deleteLeadRequest(id: string): Promise<void> {
  await api.delete(`/leads/${id}`);
}

export function leadStatsToCards(stats: LeadStats) {
  return [
    { label: 'Open leads', value: String(stats.openLeads) },
    { label: 'Qualified', value: String(stats.qualified) },
    { label: 'Pipeline value', value: stats.pipelineValueLabel },
  ];
}
