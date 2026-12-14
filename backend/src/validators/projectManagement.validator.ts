import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const projectSchema = z.object({
  name: z.string().trim().min(1).max(200),
  customer: z.string().trim().min(1).max(200),
  manager: z.string().trim().min(1).max(200),
  health: z.string().trim().min(1).max(50).default('On track'),
  end: dateSchema,
  status: z.string().trim().min(1).max(50).default('PLANNING'),
});

export const projectUpdateSchema = projectSchema.partial();

export const taskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  project: z.string().trim().min(1).max(200),
  assignee: z.string().trim().max(200).optional(),
  due: dateSchema,
  priority: z.string().trim().min(1).max(50).default('MEDIUM'),
  status: z.string().trim().min(1).max(50).default('TODO'),
});

export const taskUpdateSchema = taskSchema.partial();

export const taskAssignmentSchema = z.object({
  task: z.string().trim().min(1).max(200),
  assignee: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(100),
  allocated: z.coerce.number().positive().max(24),
  week: dateSchema.optional(),
});

export const taskAssignmentUpdateSchema = taskAssignmentSchema.partial();

export const milestoneSchema = z.object({
  name: z.string().trim().min(1).max(200),
  project: z.string().trim().min(1).max(200),
  due: dateSchema,
  status: z.string().trim().min(1).max(50).default('PENDING'),
});

export const milestoneUpdateSchema = milestoneSchema.partial();
