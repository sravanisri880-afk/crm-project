import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const assetSchema = z.object({
  name: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(100),
  serial: z.string().trim().min(1).max(200),
  status: z.string().trim().min(1).max(50).default('AVAILABLE'),
});
export const assetUpdateSchema = assetSchema.partial();

export const assetAssignmentSchema = z.object({
  asset: z.string().trim().min(1).max(200),
  employee: z.string().trim().min(1).max(200),
  from: dateSchema,
  until: dateSchema.optional().or(z.literal('')),
});
export const assetAssignmentUpdateSchema = assetAssignmentSchema.partial();

export const maintenanceSchema = z.object({
  asset: z.string().trim().min(1).max(200),
  vendor: z.string().trim().max(200).optional().or(z.literal('')),
  due: dateSchema,
  status: z.string().trim().min(1).max(50).default('SCHEDULED'),
});
export const maintenanceUpdateSchema = maintenanceSchema.partial();

export const warrantySchema = z.object({
  asset: z.string().trim().min(1).max(200),
  vendor: z.string().trim().max(200).optional().or(z.literal('')),
  expires: dateSchema,
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const warrantyUpdateSchema = warrantySchema.partial();

export const licenseSchema = z.object({
  name: z.string().trim().min(1).max(200),
  seats: z.coerce.number().int().nonnegative(),
  used: z.coerce.number().int().nonnegative(),
  renews: dateSchema,
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const licenseUpdateSchema = licenseSchema.partial();
