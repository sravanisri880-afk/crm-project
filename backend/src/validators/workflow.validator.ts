import { z } from 'zod';

export const taskAssignmentSchema = z.object({
  task: z.string().trim().min(1).max(200),
  assignee: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(100),
  allocated: z.coerce.number().positive().max(24),
  week: z.string().trim().min(1).max(100).optional(),
});

export const ticketSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  project: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(4000),
  priority: z.string().trim().min(1).max(50),
  status: z.string().trim().optional(),
  assignedTo: z.string().trim().max(200).optional(),
});

export const ticketUpdateSchema = ticketSchema.partial();

export const ticketAssignmentSchema = z.object({
  ticket: z.string().trim().min(1).max(200),
  employee: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(4000),
});

export const ticketAssignmentUpdateSchema = ticketAssignmentSchema.partial();
export const ticketAssignmentStatusSchema = z.object({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED']),
});

export const myLeaveSchema = z.object({
  type: z.string().trim().min(1).max(100),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const myLeaveQuerySchema = z.object({
  statusGroup: z.enum(['pending', 'approved']).optional(),
});

export const leaveSchema = z.object({
  employee: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(100),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.string().trim().min(1).max(50).optional(),
});

export const leaveUpdateSchema = leaveSchema.partial();

export const employeeSchema = z.object({
  name: z.string().trim().min(1).max(200),
  designation: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(7).max(30),
  role: z.string().trim().optional(),
  status: z.string().trim().optional(),
});

export const employeeUpdateSchema = employeeSchema.partial();
