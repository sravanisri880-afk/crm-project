import { randomUUID } from 'node:crypto';
import { hash } from 'bcryptjs';
import { Prisma, UserRole } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';
import { emailService } from './email.service.js';

export interface AuthContext {
  role: string;
}

interface UserInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  designation: string;
  role: UserRole;
  status?: string;
}

interface CustomFieldInput {
  module: string;
  name: string;
  type: string;
  required: boolean;
  options?: string[];
}

interface WorkflowInput {
  name: string;
  description?: string;
  steps: string[];
  status?: string;
}

interface IntegrationInput {
  description?: string;
  url?: string;
  status?: string;
}

interface SettingsInput {
  companyName?: string;
  timezone?: string;
  twoFactorEnabled?: boolean;
}

const ROLE_DEFINITIONS = {
  SUPER_ADMIN: ['dashboard', 'crm', 'pm', 'hr', 'finance', 'helpdesk', 'assets', 'documents', 'reports', 'admin', 'me', 'portal'],
  ADMIN: ['dashboard', 'crm', 'pm', 'hr', 'finance', 'helpdesk', 'assets', 'documents', 'reports', 'admin', 'me', 'portal'],
  SALES_MANAGER: ['dashboard', 'crm', 'documents', 'reports', 'me'],
  SALES_EXECUTIVE: ['dashboard', 'crm', 'me'],
  HR_MANAGER: ['dashboard', 'hr', 'documents', 'reports', 'me'],
  RECRUITER: ['dashboard', 'hr', 'me'],
  PROJECT_MANAGER: ['dashboard', 'pm', 'documents', 'reports', 'me'],
  FINANCE_MANAGER: ['dashboard', 'finance', 'documents', 'reports', 'me'],
  SUPPORT_AGENT: ['dashboard', 'helpdesk', 'documents', 'me'],
  EMPLOYEE: ['dashboard', 'me', 'documents', 'helpdesk'],
  CLIENT: ['portal'],
} satisfies Record<UserRole, string[]>;

const DEFAULT_WORKFLOWS = [
  {
    name: 'Lead qualification',
    description: 'Standard sales lead qualification path.',
    steps: ['New lead', 'Owner assigned', 'First contact', 'Qualified / lost'],
  },
  {
    name: 'Leave approval',
    description: 'Employee leave approval path.',
    steps: ['Employee submits', 'Manager review', 'HR confirm', 'Calendar updated'],
  },
  {
    name: 'Invoice collection',
    description: 'Invoice collection and receipt path.',
    steps: ['Invoice issued', 'Reminder', 'Receipt recorded', 'Closed'],
  },
  {
    name: 'Ticket SLA',
    description: 'Support ticket response and resolution path.',
    steps: ['Created', 'Assigned', 'First response', 'Resolved'],
  },
];

const DEFAULT_INTEGRATIONS = [
  {
    name: 'Mattermost',
    description: 'Team chat and operational alerts.',
    url: 'https://mattermost.local',
    status: 'Connected',
  },
  {
    name: 'GitLab CE',
    description: 'Source control and deployment activity.',
    url: 'https://gitlab.local',
    status: 'Connected',
  },
  {
    name: 'BookStack',
    description: 'Internal knowledge base and documentation.',
    url: '/helpdesk/knowledge-base',
    status: 'Connected',
  },
  {
    name: 'Vaultwarden',
    description: 'Password manager for shared credentials.',
    url: 'https://vault.local',
    status: 'Not connected',
  },
  {
    name: 'Email (SMTP)',
    description: 'Transactional account and notification email.',
    url: '/admin/settings',
    status: 'Configured',
  },
];

function code(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function fullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

function assertAdmin(auth: AuthContext): void {
  if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
    throw new HttpError(403, 'Not allowed to manage administration data');
  }
}

function fieldKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function userItem(user: {
  id: string;
  userCode: string;
  firstName: string;
  lastName: string;
  designation: string;
  email: string;
  phone: string;
  role: UserRole;
  status: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: user.id,
    _id: user.id,
    userCode: user.userCode,
    name: fullName(user.firstName, user.lastName),
    firstName: user.firstName,
    lastName: user.lastName,
    designation: user.designation,
    email: user.email,
    phone: user.phone,
    role: user.role,
    roleName: user.role,
    status: user.status,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function customFieldItem(field: {
  id: string;
  fieldCode: string;
  module: string;
  name: string;
  fieldKey: string;
  type: string;
  required: boolean;
  options: Prisma.JsonValue | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: field.id,
    _id: field.id,
    fieldCode: field.fieldCode,
    module: field.module,
    name: field.name,
    fieldKey: field.fieldKey,
    type: field.type,
    fieldType: field.type,
    required: field.required ? 'true' : 'false',
    requiredValue: field.required,
    options: Array.isArray(field.options) ? field.options.map(String) : null,
    createdAt: field.createdAt.toISOString(),
    updatedAt: field.updatedAt.toISOString(),
  };
}

function workflowItem(workflow: {
  id: string;
  workflowCode: string;
  name: string;
  description: string | null;
  steps: Prisma.JsonValue;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: workflow.id,
    workflowCode: workflow.workflowCode,
    name: workflow.name,
    description: workflow.description ?? '',
    steps: Array.isArray(workflow.steps) ? workflow.steps.map(String) : [],
    status: workflow.status,
    createdAt: workflow.createdAt.toISOString(),
    updatedAt: workflow.updatedAt.toISOString(),
  };
}

export const adminService = {
  async listUsers(auth: AuthContext) {
    assertAdmin(auth);
    const users = await prisma.user.findMany({ orderBy: { firstName: 'asc' } });
    return {
      users: users.map(userItem),
      total: users.length,
      page: 1,
      limit: users.length,
      stats: {
        activeUsers: users.filter((user) => user.status === 'ACTIVE').length,
      },
    };
  },

  async createUser(auth: AuthContext, input: UserInput) {
    assertAdmin(auth);
    const normalizedEmail = input.email.trim().toLowerCase();
    const temporaryPassword = `${input.firstName}123`;
    const passwordHash = await hash(temporaryPassword, 12);
    let user;
    try {
      user = await prisma.user.create({
        data: {
          userCode: code('USR'),
          firstName: input.firstName,
          lastName: input.lastName,
          email: normalizedEmail,
          phone: input.phone,
          designation: input.designation,
          role: input.role,
          status: input.status ?? 'ACTIVE',
          passwordHash,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new HttpError(409, 'Email already registered');
      }
      throw error;
    }
    let emailSent = false;
    try {
      await emailService.sendEmployeeCredentials(
        normalizedEmail,
        input.firstName,
        normalizedEmail,
        temporaryPassword,
      );
      emailSent = true;
    } catch (error) {
      console.error('User credentials email failed', error);
    }
    return {
      user: userItem(user),
      emailSent,
      temporaryPassword,
    };
  },

  async updateUser(auth: AuthContext, id: string, input: Partial<UserInput>) {
    assertAdmin(auth);
    const user = await prisma.user.update({
      where: { id },
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email?.trim().toLowerCase(),
        phone: input.phone,
        designation: input.designation,
        role: input.role,
        status: input.status,
      },
    });
    return userItem(user);
  },

  async deleteUser(auth: AuthContext, id: string) {
    assertAdmin(auth);
    await prisma.user.delete({ where: { id } });
  },

  async listCustomFields(auth: AuthContext) {
    assertAdmin(auth);
    const fields = await prisma.customField.findMany({
      orderBy: [{ module: 'asc' }, { name: 'asc' }],
    });
    return {
      customFields: fields.map(customFieldItem),
      total: fields.length,
      page: 1,
      limit: fields.length,
      stats: { definedFields: fields.length },
    };
  },

  async createCustomField(auth: AuthContext, input: CustomFieldInput) {
    assertAdmin(auth);
    const key = fieldKey(input.name);
    const field = await prisma.customField.create({
      data: {
        fieldCode: code('FLD'),
        module: input.module,
        name: input.name,
        fieldKey: key,
        type: input.type,
        required: input.required,
        options: input.options,
      },
    });
    return customFieldItem(field);
  },

  async updateCustomField(
    auth: AuthContext,
    id: string,
    input: Partial<CustomFieldInput>,
  ) {
    assertAdmin(auth);
    const field = await prisma.customField.update({
      where: { id },
      data: {
        module: input.module,
        name: input.name,
        fieldKey: input.name ? fieldKey(input.name) : undefined,
        type: input.type,
        required: input.required,
        options: input.options,
      },
    });
    return customFieldItem(field);
  },

  async deleteCustomField(auth: AuthContext, id: string) {
    assertAdmin(auth);
    await prisma.customField.delete({ where: { id } });
  },

  async listAudit(auth: AuthContext) {
    assertAdmin(auth);
    const logs = await prisma.auditLog.findMany({ orderBy: { at: 'desc' } });
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const auditLogs = logs.map((log) => ({
      id: log.id,
      _id: log.id,
      actor: log.actor,
      action: log.action,
      entity: log.entity,
      at: log.at.toISOString(),
      createdAt: log.createdAt.toISOString(),
    }));
    return {
      auditLogs,
      total: logs.length,
      page: 1,
      limit: logs.length,
      stats: {
        eventsToday: logs.filter((log) => log.at >= today).length,
      },
    };
  },

  async getAudit(auth: AuthContext, id: string) {
    assertAdmin(auth);
    const log = await prisma.auditLog.findUnique({ where: { id } });
    if (!log) {
      throw new HttpError(404, 'Audit log not found');
    }
    return {
      id: log.id,
      _id: log.id,
      actor: log.actor,
      action: log.action,
      entity: log.entity,
      at: log.at.toISOString(),
      createdAt: log.createdAt.toISOString(),
    };
  },

  async listRoles(auth: AuthContext) {
    assertAdmin(auth);
    const roles = Object.keys(ROLE_DEFINITIONS) as UserRole[];
    const stored = await prisma.rolePermission.findMany();
    const storedMap = new Map(
      stored.map((permission) => [
        `${permission.role}:${permission.module}`,
        permission,
      ]),
    );
    return {
      roles: roles.map((role) => ({
        role,
        modules: ROLE_DEFINITIONS[role].map((module) => {
          const permission = storedMap.get(`${role}:${module}`);
          return {
            module,
            canRead: permission?.canRead ?? true,
            canWrite: permission?.canWrite ?? false,
          };
        }),
      })),
    };
  },

  async updateRolePermission(
    auth: AuthContext,
    role: UserRole,
    input: { module: string; canRead: boolean; canWrite: boolean },
  ) {
    assertAdmin(auth);
    const permission = await prisma.rolePermission.upsert({
      where: {
        role_module: { role, module: input.module },
      },
      update: {
        canRead: input.canRead,
        canWrite: input.canWrite,
      },
      create: {
        role,
        module: input.module,
        canRead: input.canRead,
        canWrite: input.canWrite,
      },
    });
    return {
      role: permission.role,
      module: permission.module,
      canRead: permission.canRead,
      canWrite: permission.canWrite,
    };
  },

  async listWorkflows(auth: AuthContext) {
    assertAdmin(auth);
    let workflows = await prisma.workflow.findMany({
      orderBy: { name: 'asc' },
    });
    if (workflows.length === 0) {
      await prisma.$transaction(
        DEFAULT_WORKFLOWS.map((workflow) =>
          prisma.workflow.create({
            data: {
              workflowCode: code('WF'),
              name: workflow.name,
              description: workflow.description,
              steps: workflow.steps,
            },
          }),
        ),
      );
      workflows = await prisma.workflow.findMany({ orderBy: { name: 'asc' } });
    }
    return { workflows: workflows.map(workflowItem) };
  },

  async createWorkflow(auth: AuthContext, input: WorkflowInput) {
    assertAdmin(auth);
    const workflow = await prisma.workflow.create({
      data: {
        workflowCode: code('WF'),
        name: input.name,
        description: input.description,
        steps: input.steps,
        status: input.status ?? 'ACTIVE',
      },
    });
    return workflowItem(workflow);
  },

  async updateWorkflow(
    auth: AuthContext,
    id: string,
    input: Partial<WorkflowInput>,
  ) {
    assertAdmin(auth);
    const workflow = await prisma.workflow.update({
      where: { id },
      data: {
        name: input.name,
        description: input.description,
        steps: input.steps,
        status: input.status,
      },
    });
    return workflowItem(workflow);
  },

  async deleteWorkflow(auth: AuthContext, id: string) {
    assertAdmin(auth);
    await prisma.workflow.delete({ where: { id } });
  },

  async listIntegrations(auth: AuthContext) {
    assertAdmin(auth);
    let integrations = await prisma.integration.findMany({
      orderBy: { name: 'asc' },
    });
    if (integrations.length === 0) {
      await prisma.$transaction(
        DEFAULT_INTEGRATIONS.map((integration) =>
          prisma.integration.create({
            data: {
              integrationCode: code('INT'),
              name: integration.name,
              description: integration.description,
              url: integration.url,
              status: integration.status,
            },
          }),
        ),
      );
      integrations = await prisma.integration.findMany({ orderBy: { name: 'asc' } });
    }
    return {
      integrations: integrations.map((integration) => ({
        id: integration.id,
        integrationCode: integration.integrationCode,
        name: integration.name,
        description: integration.description,
        url: integration.url,
        status: integration.status,
        createdAt: integration.createdAt.toISOString(),
        updatedAt: integration.updatedAt.toISOString(),
      })),
    };
  },

  async updateIntegration(
    auth: AuthContext,
    id: string,
    input: IntegrationInput,
  ) {
    assertAdmin(auth);
    const integration = await prisma.integration.update({
      where: { id },
      data: input,
    });
    return {
      id: integration.id,
      integrationCode: integration.integrationCode,
      name: integration.name,
      description: integration.description,
      url: integration.url,
      status: integration.status,
      createdAt: integration.createdAt.toISOString(),
      updatedAt: integration.updatedAt.toISOString(),
    };
  },

  async getSettings(auth: AuthContext) {
    assertAdmin(auth);
    const settings = await prisma.systemSetting.findMany();
    const values = Object.fromEntries(settings.map((item) => [item.key, item.value]));
    return {
      companyName: typeof values.companyName === 'string'
        ? values.companyName
        : 'Quantum Digital Labs Pvt Ltd',
      timezone: typeof values.timezone === 'string'
        ? values.timezone
        : 'Asia/Kolkata',
      twoFactorEnabled: typeof values.twoFactorEnabled === 'boolean'
        ? values.twoFactorEnabled
        : false,
    };
  },

  async updateSettings(auth: AuthContext, input: SettingsInput) {
    assertAdmin(auth);
    const entries = Object.entries(input).filter(([, value]) => value !== undefined);
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.systemSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
      ),
    );
    return this.getSettings(auth);
  },
};
