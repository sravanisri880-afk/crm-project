import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const invoiceSchema = z.object({
  customer: z.string().trim().min(1).max(200),
  amount: z.coerce.number().nonnegative(),
  due: dateSchema,
  status: z.string().trim().min(1).max(50).default('DRAFT'),
});
export const invoiceUpdateSchema = invoiceSchema.partial();

export const purchaseSchema = z.object({
  vendor: z.string().trim().min(1).max(200),
  item: z.string().trim().min(1).max(300),
  amount: z.coerce.number().nonnegative(),
  status: z.string().trim().min(1).max(50).default('PENDING_APPROVAL'),
});
export const purchaseUpdateSchema = purchaseSchema.partial();

export const vendorSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(1).max(50),
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const vendorUpdateSchema = vendorSchema.partial();

export const paymentSchema = z.object({
  party: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(50),
  method: z.string().trim().min(1).max(50).optional(),
  amount: z.coerce.number().nonnegative(),
  status: z.string().trim().min(1).max(50).default('COMPLETED'),
});
export const paymentUpdateSchema = paymentSchema.partial();

export const expenseSchema = z.object({
  category: z.string().trim().min(1).max(200),
  submittedBy: z.string().trim().min(1).max(200),
  amount: z.coerce.number().nonnegative(),
  status: z.string().trim().min(1).max(50).default('SUBMITTED'),
});
export const expenseUpdateSchema = expenseSchema.partial();

export const bankingSchema = z.object({
  account: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(50),
  balance: z.coerce.number(),
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const bankingUpdateSchema = bankingSchema.partial();

export const chartAccountSchema = z.object({
  code: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(50),
  parentCode: z.string().trim().min(1).max(50).optional(),
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const chartAccountUpdateSchema = chartAccountSchema.partial();
