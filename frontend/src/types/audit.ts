export interface AuditListItem {
  id: string;
  _id: string;
  actor: string;
  action: string;
  entity: string;
  at: string;
  createdAt: string;
}

export interface AuditStats {
  eventsToday: number;
}

export interface AuditListResult {
  auditLogs: AuditListItem[];
  total: number;
  page: number;
  limit: number;
  stats: AuditStats;
}
