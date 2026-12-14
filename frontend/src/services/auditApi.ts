import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { AuditListItem, AuditListResult, AuditStats } from '../types/audit';

/** List audit logs — backend is read-only (`GET /api/audit`). */
export async function listAuditLogsRequest(): Promise<AuditListResult> {
  const response = await api.get<ApiSuccess<AuditListResult>>('/audit');
  return response.data.data;
}

export async function getAuditStatsRequest(): Promise<AuditStats> {
  const response = await api.get<ApiSuccess<{ stats: AuditStats }>>('/audit/statistics');
  return response.data.data.stats;
}

export async function getAuditLogRequest(id: string): Promise<AuditListItem> {
  const response = await api.get<ApiSuccess<{ auditLog: AuditListItem }>>(`/audit/${id}`);
  return response.data.data.auditLog;
}

export function auditStatsToCards(stats: AuditStats) {
  return [{ label: 'Events today', value: String(stats.eventsToday) }];
}
