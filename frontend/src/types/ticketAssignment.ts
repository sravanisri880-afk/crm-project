export interface TicketAssignmentListItem {
  id: string;
  _id: string;
  assignmentCode: string;
  ticket: string;
  ticketId: string;
  employee: string;
  employeeId: string;
  /** Same as employee — Assigned to display name. */
  assignedTo: string;
  agent: string;
  agentId: string;
  description: string;
  status: string;
  /** @deprecated Prefer description */
  queue: string;
  since: string;
  assignedDate: string;
  /** Ticket creator (requester). */
  createdBy: string;
  createdById: string;
  /** User who created this assignment. */
  assignedBy: string;
  assignedById: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketAssignmentStats {
  assigned: number;
}

export interface TicketAssignmentListResult {
  ticketAssignments: TicketAssignmentListItem[];
  total: number;
  page: number;
  limit: number;
  stats: TicketAssignmentStats;
}
