import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type {
  TicketAssignmentListItem,
  TicketAssignmentListResult,
  TicketAssignmentStats,
} from '../types/ticketAssignment';

/** Build create/update body — agent and assigned date are system-managed. */
function ticketAssignmentPayload(form: Record<string, string>): Record<string, string> {
  const payload: Record<string, string> = {};
  if (form.ticket !== undefined && form.ticket.trim() !== '') {
    payload.ticket = form.ticket.trim();
  }
  if (form.employee !== undefined && form.employee.trim() !== '') {
    payload.employee = form.employee.trim();
  }
  if (form.description !== undefined && form.description.trim() !== '') {
    payload.description = form.description.trim();
  }
  if (form.status !== undefined && form.status.trim() !== '') {
    payload.status = form.status.trim();
  }
  return payload;
}

export async function listTicketAssignmentsRequest(): Promise<TicketAssignmentListResult> {
  const response = await api.get<ApiSuccess<TicketAssignmentListResult>>('/ticket-assignments');
  return response.data.data;
}

export async function getTicketAssignmentStatsRequest(): Promise<TicketAssignmentStats> {
  const response = await api.get<ApiSuccess<{ stats: TicketAssignmentStats }>>(
    '/ticket-assignments/statistics',
  );
  return response.data.data.stats;
}

export async function listTicketAssignmentAgentOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ agents: string[] }>>(
    '/ticket-assignments/agent-options',
  );
  return response.data.data.agents;
}

export async function listTicketAssignmentEmployeeOptionsRequest(): Promise<string[]> {
  const response = await api.get<ApiSuccess<{ employees: string[] }>>(
    '/ticket-assignments/employee-options',
  );
  return response.data.data.employees;
}

export async function createTicketAssignmentRequest(
  payload: Record<string, string>,
): Promise<TicketAssignmentListItem> {
  const response = await api.post<ApiSuccess<{ ticketAssignment: TicketAssignmentListItem }>>(
    '/ticket-assignments',
    ticketAssignmentPayload(payload),
  );
  return response.data.data.ticketAssignment;
}

export async function updateTicketAssignmentRequest(
  id: string,
  payload: Record<string, string>,
): Promise<TicketAssignmentListItem> {
  const response = await api.put<ApiSuccess<{ ticketAssignment: TicketAssignmentListItem }>>(
    `/ticket-assignments/${id}`,
    ticketAssignmentPayload(payload),
  );
  return response.data.data.ticketAssignment;
}

export async function deleteTicketAssignmentRequest(id: string): Promise<void> {
  await api.delete(`/ticket-assignments/${id}`);
}

export function ticketAssignmentStatsToCards(stats: TicketAssignmentStats) {
  return [{ label: 'Assigned', value: String(stats.assigned) }];
}
