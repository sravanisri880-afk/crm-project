import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export interface LeadInput {
  name: string;
  contactPerson?: string;
  company: string;
  companyName?: string;
  email?: string;
  phone?: string;
  website?: string;
  industry?: string;
  location?: string;
  source?: string;
  customer?: string;
  status?: string;
  priority?: string;
  value?: number;
  expectedValue?: number;
  nextFollowUp?: string;
  notes?: string;
}

export interface LeadListOptions {
  page: number;
  limit: number;
  search?: string;
  status?: string;
}

export interface AuthContext {
  userId: string;
  role: string;
}

const leadSelect = {
  id: true,
  leadCode: true,
  name: true,
  contactPerson: true,
  company: true,
  companyName: true,
  email: true,
  phone: true,
  website: true,
  industry: true,
  location: true,
  source: true,
  status: true,
  priority: true,
  expectedValue: true,
  nextFollowUp: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  customerId: true,
  customer: {
    select: {
      name: true,
    },
  },
  owner: {
    select: {
      firstName: true,
      lastName: true,
    },
  },
} satisfies Prisma.LeadSelect;

type LeadRecord = Prisma.LeadGetPayload<{ select: typeof leadSelect }>;

function createCode(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function fullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

function canManageAll(role: string): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'SALES_MANAGER';
}

function toLeadItem(lead: LeadRecord) {
  const owner = fullName(lead.owner.firstName, lead.owner.lastName);
  const expectedValue = Number(lead.expectedValue);

  return {
    id: lead.id,
    _id: lead.id,
    leadId: lead.leadCode,
    name: lead.name,
    contactPerson: lead.contactPerson ?? '',
    company: lead.company,
    companyName: lead.companyName ?? '',
    email: lead.email ?? '',
    phone: lead.phone ?? '',
    website: lead.website ?? '',
    industry: lead.industry ?? '',
    location: lead.location ?? '',
    source: lead.source,
    customer: lead.customer?.name ?? '',
    customerId: lead.customerId ?? '',
    owner,
    assignedTo: owner,
    status: lead.status,
    priority: lead.priority ?? '',
    value: expectedValue.toLocaleString('en-IN'),
    expectedValue,
    nextFollowUp: lead.nextFollowUp?.toISOString().slice(0, 10) ?? '',
    notes: lead.notes ?? '',
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  };
}

function parseOptionalDate(value?: string): Date | undefined {
  if (!value) {
    return undefined;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, 'Invalid follow-up date');
  }
  return date;
}

async function resolveCustomer(
  tx: Prisma.TransactionClient,
  customerName: string,
  ownerId: string,
): Promise<string> {
  const existing = await tx.customer.findFirst({
    where: { name: customerName },
    select: { id: true },
  });
  if (existing) {
    return existing.id;
  }

  const customer = await tx.customer.create({
    data: {
      customerCode: createCode('CUS'),
      name: customerName,
      industry: 'Unknown',
      city: 'Unknown',
      ownerId,
      arr: 0,
      status: 'ACTIVE',
    },
    select: { id: true },
  });
  return customer.id;
}

function leadData(input: LeadInput, ownerId: string) {
  const expectedValue = input.value ?? input.expectedValue ?? 0;
  return {
    name: input.name,
    contactPerson: input.contactPerson,
    company: input.company,
    companyName: input.companyName,
    email: input.email,
    phone: input.phone,
    website: input.website,
    industry: input.industry,
    location: input.location,
    source: input.source ?? 'Website',
    ownerId,
    status: input.status ?? 'NEW',
    priority: input.priority,
    expectedValue,
    nextFollowUp: parseOptionalDate(input.nextFollowUp),
    notes: input.notes,
  };
}

async function findOwnedLead(id: string, auth: AuthContext) {
  const lead = await prisma.lead.findFirst({
    where: {
      id,
      ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
    },
    select: leadSelect,
  });

  if (!lead) {
    throw new HttpError(404, 'Lead not found');
  }
  return lead;
}

export const leadService = {
  async list(auth: AuthContext, options: LeadListOptions) {
    const skip = (options.page - 1) * options.limit;
    const where: Prisma.LeadWhereInput = {
      ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
      ...(options.status ? { status: options.status } : {}),
      ...(options.search
        ? {
            OR: [
              { name: { contains: options.search, mode: 'insensitive' } },
              { company: { contains: options.search, mode: 'insensitive' } },
              { email: { contains: options.search, mode: 'insensitive' } },
              { phone: { contains: options.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        select: leadSelect,
        orderBy: { updatedAt: 'desc' },
        skip,
        take: options.limit,
      }),
      prisma.lead.count({ where }),
    ]);

    return {
      leads: leads.map(toLeadItem),
      total,
      page: options.page,
      limit: options.limit,
    };
  },

  async statistics(auth: AuthContext) {
    const where: Prisma.LeadWhereInput = canManageAll(auth.role)
      ? {}
      : { ownerId: auth.userId };
    const groups = await prisma.lead.groupBy({
      by: ['status'],
      where,
      _count: { _all: true },
      _sum: { expectedValue: true },
    });

    let openLeads = 0;
    let qualified = 0;
    let pipelineValue = 0;
    for (const group of groups) {
      const count = group._count._all;
      if (group.status === 'NEW' || group.status === 'CONTACTED') {
        openLeads += count;
      }
      if (group.status === 'QUALIFIED') {
        qualified += count;
      }
      pipelineValue += Number(group._sum.expectedValue ?? 0);
    }

    return {
      openLeads,
      qualified,
      pipelineValue,
      pipelineValueLabel: `₹${pipelineValue.toLocaleString('en-IN')}`,
    };
  },

  async customerOptions() {
    const customers = await prisma.customer.findMany({
      distinct: ['name'],
      select: { name: true },
      orderBy: { name: 'asc' },
    });
    return customers.map((customer) => customer.name);
  },

  async create(auth: AuthContext, input: LeadInput) {
    const lead = await prisma.$transaction(async (tx) => {
      const customerId =
        input.customer?.trim()
          ? await resolveCustomer(tx, input.customer.trim(), auth.userId)
          : undefined;

      return tx.lead.create({
        data: {
          ...leadData(input, auth.userId),
          leadCode: createCode('LD'),
          ...(customerId ? { customerId } : {}),
        },
        select: leadSelect,
      });
    });

    return toLeadItem(lead);
  },

  async update(auth: AuthContext, id: string, input: LeadInput) {
    await findOwnedLead(id, auth);
    const lead = await prisma.$transaction(async (tx) => {
      let customerId: string | null | undefined;
      if (input.customer !== undefined) {
        customerId = input.customer.trim()
          ? await resolveCustomer(tx, input.customer.trim(), auth.userId)
          : null;
      }

      const data: Prisma.LeadUpdateInput = {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.contactPerson !== undefined
          ? { contactPerson: input.contactPerson || null }
          : {}),
        ...(input.company !== undefined ? { company: input.company } : {}),
        ...(input.companyName !== undefined
          ? { companyName: input.companyName || null }
          : {}),
        ...(input.email !== undefined ? { email: input.email || null } : {}),
        ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
        ...(input.website !== undefined ? { website: input.website || null } : {}),
        ...(input.industry !== undefined ? { industry: input.industry || null } : {}),
        ...(input.location !== undefined ? { location: input.location || null } : {}),
        ...(input.source !== undefined ? { source: input.source } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.priority !== undefined ? { priority: input.priority || null } : {}),
        ...(input.value !== undefined || input.expectedValue !== undefined
          ? { expectedValue: input.value ?? input.expectedValue ?? 0 }
          : {}),
        ...(input.nextFollowUp !== undefined
          ? { nextFollowUp: parseOptionalDate(input.nextFollowUp) ?? null }
          : {}),
        ...(input.notes !== undefined ? { notes: input.notes || null } : {}),
        ...(customerId !== undefined
          ? {
              customer:
                customerId === null
                  ? { disconnect: true }
                  : { connect: { id: customerId } },
            }
          : {}),
      };

      return tx.lead.update({
        where: { id },
        data,
        select: leadSelect,
      });
    });

    return toLeadItem(lead);
  },

  async delete(auth: AuthContext, id: string): Promise<void> {
    await findOwnedLead(id, auth);
    await prisma.lead.delete({ where: { id } });
  },
};
