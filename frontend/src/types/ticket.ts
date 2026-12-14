export interface TicketListItem {
  id: string;
  _id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  /** @deprecated Prefer assignedTo */
  employee: string;
  employeeId: string;
  assignedTo: string;
  assignedToId: string;
  project: string;
  projectId: string;
  priority: string;
  agent: string;
  agentId: string;
  createdBy: string;
  createdById: string;
  sla: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketStats {
  open: number;
  slaRisk: number;
}

export interface TicketListResult {
  tickets: TicketListItem[];
  total: number;
  page: number;
  limit: number;
  stats: TicketStats;
}
