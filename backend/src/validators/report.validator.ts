import { z } from 'zod';

export const customReportQuerySchema = z.object({
  module: z.enum([
    'leads',
    'opportunities',
    'projects',
    'tickets',
    'invoices',
    'employees',
  ]),
  contains: z.string().trim().max(200).optional(),
  search: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  sortBy: z.string().trim().max(100).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});
