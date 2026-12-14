import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { TicketListItem, TicketListResult, TicketStats } from '../types/ticket';

/** Build create/update body — createdBy/agent/sla are system-managed. */
function ticketPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.subject !== undefined && form.subject.trim() !== '') {
    payload.subject = form.subject.trim();
  }
  if (form.project !== undefined && form.project.trim() !== '') {
    payload.project = form.project.trim();
  }
  if (form.description !== undefined && form.description.trim() !== '') {
    payload.description = form.description.trim();
  }
  if (form.priority !== undefined && form.priority.trim() !== '') {
    payload.priority = form.priority.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  if (form.assignedTo !== undefined && form.assignedTo.trim() !== '') {
    payload.assignedTo = form.assignedTo.trim();
  }
  return payload;
}

export async function listTicketsRequest(): Promise<TicketListResult> {
  const response = await api.get<ApiSuccess<TicketListResult>>('/tickets');
  return response.data.data;
}

export async function getTicketStatsRequest(): Promise<TicketStats> {
  const response = await api.get<ApiSuccess<{ stats: TicketStats }>>('/tickets/statistics');
  return response.data.data.stats;
}

export async function listTicketEmployeeOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ employees: string[] }>>('/tickets/employee-options');
  return response.data.data.employees;
}

export async function listTicketProjectOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ projects: string[] }>>('/tickets/project-options');
  return response.data.data.projects;
}

export async function createTicketRequest(payload: Record<string, string>): Promise<TicketListItem> {
  const response = await api.post<ApiSuccess<{ ticket: TicketListItem }>>(
    '/tickets',
    ticketPayload(payload),
  );
  return response.data.data.ticket;
}

export async function updateTicketRequest(
  id: string,
  payload: Record<string, string>,
): Promise<TicketListItem> {
  const response = await api.put<ApiSuccess<{ ticket: TicketListItem }>>(
    `/tickets/${id}`,
    ticketPayload(payload),
  );
  return response.data.data.ticket;
}

export async function deleteTicketRequest(id: string): Promise<void> {
  await api.delete(`/tickets/${id}`);
}

export function ticketStatsToCards(stats: TicketStats) {
  return [
    { label: 'Open', value: String(stats.open) },
    { label: 'SLA risk', value: String(stats.slaRisk) },
  ];
}
