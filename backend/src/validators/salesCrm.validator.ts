import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const customerSchema = z.object({
  name: z.string().trim().min(1).max(200),
  industry: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  country: z.string().trim().max(100).optional(),
  website: z.string().trim().max(255).optional(),
  arr: z.coerce.number().nonnegative(),
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});

export const customerUpdateSchema = customerSchema.partial();

export const opportunitySchema = z.object({
  name: z.string().trim().min(1).max(200),
  customer: z.string().trim().min(1).max(200),
  amount: z.coerce.number().nonnegative(),
  close: dateSchema,
  stage: z.string().trim().min(1).max(50).default('NEW'),
});

export const opportunityUpdateSchema = opportunitySchema.partial();

export const followUpSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  related: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(50),
  due: dateSchema,
  status: z.string().trim().min(1).max(50).default('PENDING'),
});

export const followUpUpdateSchema = followUpSchema.partial();

export const quotationSchema = z.object({
  customer: z.string().trim().min(1).max(200),
  amount: z.coerce.number().nonnegative(),
  valid: dateSchema,
  status: z.string().trim().min(1).max(50).default('DRAFT'),
});

export const quotationUpdateSchema = quotationSchema.partial();
