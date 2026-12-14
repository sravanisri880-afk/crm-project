import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const departmentSchema = z.object({
  name: z.string().trim().min(1).max(200),
  head: z.string().trim().max(200).optional(),
  budget: z.coerce.number().nonnegative(),
});

export const departmentUpdateSchema = departmentSchema.partial();

export const attendanceSchema = z.object({
  employee: z.string().trim().min(1).max(200),
  date: dateSchema,
  in: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  out: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  status: z.string().trim().min(1).max(50).default('PRESENT'),
});

export const attendanceUpdateSchema = attendanceSchema.partial();

export const payrollSchema = z.object({
  period: z.string().trim().min(1).max(100),
  employees: z.coerce.number().int().nonnegative(),
  gross: z.coerce.number().nonnegative(),
  net: z.coerce.number().nonnegative(),
  status: z.string().trim().min(1).max(50).default('DRAFT'),
});

export const payrollUpdateSchema = payrollSchema.partial();

export const salarySlipSchema = z.object({
  employee: z.string().trim().min(1).max(200),
  period: z.string().trim().min(1).max(100),
  net: z.coerce.number().nonnegative(),
  gross: z.coerce.number().nonnegative(),
  status: z.string().trim().min(1).max(50).default('GENERATED'),
});

export const salarySlipUpdateSchema = salarySlipSchema.partial();

export const recruitmentSchema = z.object({
  title: z.string().trim().min(1).max(200),
  department: z.string().trim().min(1).max(200),
  openings: z.coerce.number().int().positive(),
  status: z.string().trim().min(1).max(50).default('OPEN'),
});

export const recruitmentUpdateSchema = recruitmentSchema.partial();
