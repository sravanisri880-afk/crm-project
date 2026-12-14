import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const contractSchema = z.object({
  name: z.string().trim().min(1).max(200),
  party: z.string().trim().min(1).max(200),
  type: z.string().trim().max(100).optional(),
  expires: dateSchema,
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const contractUpdateSchema = contractSchema.partial();

export const offerSchema = z.object({
  name: z.string().trim().min(1).max(200),
  customer: z.string().trim().min(1).max(200),
  amount: z.coerce.number().nonnegative(),
  status: z.string().trim().min(1).max(50).default('DRAFT'),
});
export const offerUpdateSchema = offerSchema.partial();
