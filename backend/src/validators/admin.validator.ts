import { z } from 'zod';

export const userSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(7).max(30),
  designation: z.string().trim().min(1).max(100),
  role: z.enum([
    'SUPER_ADMIN',
    'ADMIN',
    'SALES_MANAGER',
    'SALES_EXECUTIVE',
    'HR_MANAGER',
    'RECRUITER',
    'PROJECT_MANAGER',
    'FINANCE_MANAGER',
    'SUPPORT_AGENT',
    'EMPLOYEE',
    'CLIENT',
  ]),
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const userUpdateSchema = userSchema.partial();

export const customFieldSchema = z.object({
  module: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(50),
  required: z.preprocess(
    (value) => value === true || value === 'true',
    z.boolean(),
  ),
  options: z.array(z.string().trim().min(1)).optional(),
});
export const customFieldUpdateSchema = customFieldSchema.partial();

export const rolePermissionSchema = z.object({
  module: z.string().trim().min(1).max(100),
  canRead: z.boolean(),
  canWrite: z.boolean(),
});

export const workflowSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).optional(),
  steps: z.array(z.string().trim().min(1).max(200)).min(1).max(50),
  status: z.string().trim().min(1).max(50).default('ACTIVE'),
});
export const workflowUpdateSchema = workflowSchema.partial();

export const integrationUpdateSchema = z.object({
  description: z.string().trim().min(1).max(1000).optional(),
  url: z.string().trim().min(1).max(1000).optional(),
  status: z.string().trim().min(1).max(50).optional(),
});

export const settingsSchema = z.object({
  companyName: z.string().trim().min(1).max(200).optional(),
  timezone: z.string().trim().min(1).max(100).optional(),
  twoFactorEnabled: z.boolean().optional(),
});
