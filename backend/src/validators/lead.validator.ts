import { z } from 'zod';

const optionalText = z.string().trim().max(255).optional();

export const leadCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  contactPerson: optionalText,
  company: z.string().trim().min(1).max(200),
  companyName: optionalText,
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  phone: optionalText,
  website: optionalText,
  industry: optionalText,
  location: optionalText,
  source: z.string().trim().min(1).max(100).default('Website'),
  customer: optionalText,
  status: z.string().trim().min(1).max(50).default('NEW'),
  priority: optionalText,
  value: z.coerce.number().nonnegative().optional(),
  expectedValue: z.coerce.number().nonnegative().optional(),
  nextFollowUp: z.string().date().optional().or(z.literal('').transform(() => undefined)),
  notes: z.string().trim().max(4000).optional(),
});

export const leadUpdateSchema = leadCreateSchema.partial();

export const leadListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  search: z.string().trim().max(200).optional(),
  status: z.string().trim().max(50).optional(),
});
