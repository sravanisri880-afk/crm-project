import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export interface AuthContext {
  userId: string;
  role: string;
}

interface CustomerInput {
  name: string;
  industry: string;
  city: string;
  country?: string;
  website?: string;
  arr: number;
  status?: string;
}

interface OpportunityInput {
  name: string;
  customer: string;
  amount: number;
  close: string;
  stage?: string;
}

interface FollowUpInput {
  subject: string;
  related: string;
  type: string;
  due: string;
  status?: string;
}

interface QuotationInput {
  customer: string;
  amount: number;
  valid: string;
  status?: string;
}

function code(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function fullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

function parseDate(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, 'Invalid date');
  }
  return date;
}

function canManageAll(role: string): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'SALES_MANAGER';
}

function ownerScope(auth: AuthContext): Prisma.CustomerWhereInput {
  return canManageAll(auth.role) ? {} : { ownerId: auth.userId };
}

function formatMoney(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

async function findOwnedCustomer(id: string, auth: AuthContext) {
  const customer = await prisma.customer.findFirst({
    where: {
      id,
      ...ownerScope(auth),
    },
    select: {
      id: true,
    },
  });
  if (!customer) {
    throw new HttpError(404, 'Customer not found');
  }
}

async function resolveCustomer(
  tx: Prisma.TransactionClient,
  name: string,
  ownerId: string,
): Promise<string> {
  const existing = await tx.customer.findFirst({
    where: { name },
    select: { id: true },
  });
  if (existing) {
    return existing.id;
  }

  const customer = await tx.customer.create({
    data: {
      customerCode: code('CUS'),
      name,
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

function customerItem(customer: {
  id: string;
  customerCode: string;
  name: string;
  industry: string;
  city: string;
  country: string | null;
  website: string | null;
  owner: { firstName: string; lastName: string };
  ownerId: string;
  arr: Prisma.Decimal;
  status: string;
  convertedFromLeadId: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  const arr = Number(customer.arr);
  return {
    id: customer.id,
    _id: customer.id,
    customerCode: customer.customerCode,
    name: customer.name,
    industry: customer.industry,
    city: customer.city,
    country: customer.country ?? '',
    website: customer.website ?? '',
    owner: fullName(customer.owner.firstName, customer.owner.lastName),
    ownerId: customer.ownerId,
    arr: formatMoney(arr),
    arrValue: arr,
    status: customer.status,
    convertedFromLeadId: customer.convertedFromLeadId ?? '',
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
  };
}

function opportunityItem(opportunity: {
  id: string;
  opportunityCode: string;
  name: string;
  customer: { name: string };
  customerId: string;
  amount: Prisma.Decimal;
  close: Date;
  owner: { firstName: string; lastName: string };
  ownerId: string;
  stage: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const amount = Number(opportunity.amount);
  return {
    id: opportunity.id,
    _id: opportunity.id,
    opportunityCode: opportunity.opportunityCode,
    name: opportunity.name,
    customer: opportunity.customer.name,
    customerId: opportunity.customerId,
    amount: formatMoney(amount),
    amountValue: amount,
    close: opportunity.close.toISOString().slice(0, 10),
    owner: fullName(opportunity.owner.firstName, opportunity.owner.lastName),
    ownerId: opportunity.ownerId,
    stage: opportunity.stage,
    createdAt: opportunity.createdAt.toISOString(),
    updatedAt: opportunity.updatedAt.toISOString(),
  };
}

function followUpItem(followUp: {
  id: string;
  activityCode: string;
  subject: string;
  related: string;
  relatedType: string | null;
  relatedId: string | null;
  type: string;
  due: Date;
  owner: { firstName: string; lastName: string };
  ownerId: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: followUp.id,
    _id: followUp.id,
    activityCode: followUp.activityCode,
    subject: followUp.subject,
    related: followUp.related,
    relatedType: followUp.relatedType ?? '',
    relatedId: followUp.relatedId ?? '',
    type: followUp.type,
    due: followUp.due.toISOString().slice(0, 10),
    owner: fullName(followUp.owner.firstName, followUp.owner.lastName),
    ownerId: followUp.ownerId,
    status: followUp.status,
    createdAt: followUp.createdAt.toISOString(),
    updatedAt: followUp.updatedAt.toISOString(),
  };
}

function quotationItem(quotation: {
  id: string;
  quotationNumber: string;
  customer: { name: string };
  customerId: string;
  amount: Prisma.Decimal;
  valid: Date;
  owner: { firstName: string; lastName: string };
  ownerId: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const amount = Number(quotation.amount);
  return {
    id: quotation.id,
    _id: quotation.id,
    quotationNumber: quotation.quotationNumber,
    customer: quotation.customer.name,
    customerId: quotation.customerId,
    amount: formatMoney(amount),
    amountValue: amount,
    valid: quotation.valid.toISOString().slice(0, 10),
    owner: fullName(quotation.owner.firstName, quotation.owner.lastName),
    ownerId: quotation.ownerId,
    status: quotation.status,
    createdAt: quotation.createdAt.toISOString(),
    updatedAt: quotation.updatedAt.toISOString(),
  };
}

export const salesCrmService = {
  async listCustomers(auth: AuthContext) {
    const customers = await prisma.customer.findMany({
      where: ownerScope(auth),
      include: {
        owner: { select: { firstName: true, lastName: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      customers: customers.map(customerItem),
      total: customers.length,
      page: 1,
      limit: customers.length,
      stats: {
        activeAccounts: customers.filter((customer) => customer.status === 'ACTIVE').length,
        arr: customers.reduce((total, customer) => total + Number(customer.arr), 0),
        arrLabel: formatMoney(
          customers.reduce((total, customer) => total + Number(customer.arr), 0),
        ),
      },
    };
  },

  async createCustomer(auth: AuthContext, input: CustomerInput) {
    const customer = await prisma.customer.create({
      data: {
        customerCode: code('CUS'),
        name: input.name,
        industry: input.industry,
        city: input.city,
        country: input.country,
        website: input.website,
        ownerId: auth.userId,
        arr: input.arr,
        status: input.status ?? 'ACTIVE',
      },
      include: {
        owner: { select: { firstName: true, lastName: true } },
      },
    });
    return customerItem(customer);
  },

  async updateCustomer(auth: AuthContext, id: string, input: Partial<CustomerInput>) {
    await findOwnedCustomer(id, auth);
    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.industry ? { industry: input.industry } : {}),
        ...(input.city ? { city: input.city } : {}),
        ...(input.country !== undefined ? { country: input.country || null } : {}),
        ...(input.website !== undefined ? { website: input.website || null } : {}),
        ...(input.arr !== undefined ? { arr: input.arr } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        owner: { select: { firstName: true, lastName: true } },
      },
    });
    return customerItem(customer);
  },

  async deleteCustomer(auth: AuthContext, id: string): Promise<void> {
    await findOwnedCustomer(id, auth);
    await prisma.customer.delete({ where: { id } });
  },

  async customerStats(auth: AuthContext) {
    const [activeAccounts, arr] = await Promise.all([
      prisma.customer.count({
        where: {
          ...ownerScope(auth),
          status: 'ACTIVE',
        },
      }),
      prisma.customer.aggregate({
        where: ownerScope(auth),
        _sum: { arr: true },
      }),
    ]);
    const arrValue = Number(arr._sum.arr ?? 0);
    return {
      activeAccounts,
      arr: arrValue,
      arrLabel: formatMoney(arrValue),
    };
  },

  async listOpportunities(auth: AuthContext) {
    const opportunities = await prisma.opportunity.findMany({
      where: canManageAll(auth.role) ? {} : { ownerId: auth.userId },
      include: {
        customer: { select: { name: true } },
        owner: { select: { firstName: true, lastName: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    const open = opportunities.filter(
      (opportunity) =>
        opportunity.stage !== 'WON' && opportunity.stage !== 'LOST',
    );
    const weighted = open.reduce((total, opportunity) => {
      const weight =
        opportunity.stage === 'NEGOTIATION'
          ? 0.8
          : opportunity.stage === 'PROPOSAL'
            ? 0.6
            : opportunity.stage === 'QUALIFIED'
              ? 0.4
              : 0.2;
      return total + Number(opportunity.amount) * weight;
    }, 0);
    return {
      opportunities: opportunities.map(opportunityItem),
      total: opportunities.length,
      page: 1,
      limit: opportunities.length,
      stats: {
        openDeals: open.length,
        weightedPipeline: weighted,
        weightedPipelineLabel: formatMoney(weighted),
      },
    };
  },

  async createOpportunity(auth: AuthContext, input: OpportunityInput) {
    const opportunity = await prisma.$transaction(async (tx) => {
      const customerId = await resolveCustomer(tx, input.customer, auth.userId);
      return tx.opportunity.create({
        data: {
          opportunityCode: code('OPP'),
          name: input.name,
          customerId,
          amount: input.amount,
          close: parseDate(input.close),
          ownerId: auth.userId,
          stage: input.stage ?? 'NEW',
        },
        include: {
          customer: { select: { name: true } },
          owner: { select: { firstName: true, lastName: true } },
        },
      });
    });
    return opportunityItem(opportunity);
  },

  async updateOpportunity(
    auth: AuthContext,
    id: string,
    input: Partial<OpportunityInput>,
  ) {
    const existing = await prisma.opportunity.findFirst({
      where: {
        id,
        ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
      },
      select: { id: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Opportunity not found');
    }

    const opportunity = await prisma.$transaction(async (tx) => {
      const customerId = input.customer
        ? await resolveCustomer(tx, input.customer, auth.userId)
        : undefined;
      return tx.opportunity.update({
        where: { id },
        data: {
          ...(input.name ? { name: input.name } : {}),
          ...(customerId ? { customerId } : {}),
          ...(input.amount !== undefined ? { amount: input.amount } : {}),
          ...(input.close ? { close: parseDate(input.close) } : {}),
          ...(input.stage ? { stage: input.stage } : {}),
        },
        include: {
          customer: { select: { name: true } },
          owner: { select: { firstName: true, lastName: true } },
        },
      });
    });
    return opportunityItem(opportunity);
  },

  async deleteOpportunity(auth: AuthContext, id: string): Promise<void> {
    const existing = await prisma.opportunity.findFirst({
      where: {
        id,
        ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
      },
      select: { id: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Opportunity not found');
    }
    await prisma.opportunity.delete({ where: { id } });
  },

  async opportunityStats(auth: AuthContext) {
    const opportunities = await prisma.opportunity.findMany({
      where: canManageAll(auth.role) ? {} : { ownerId: auth.userId },
      select: { amount: true, stage: true },
    });
    const open = opportunities.filter(
      (opportunity) =>
        opportunity.stage !== 'WON' && opportunity.stage !== 'LOST',
    );
    const weighted = open.reduce((total, opportunity) => {
      const weight =
        opportunity.stage === 'NEGOTIATION'
          ? 0.8
          : opportunity.stage === 'PROPOSAL'
            ? 0.6
            : opportunity.stage === 'QUALIFIED'
              ? 0.4
              : 0.2;
      return total + Number(opportunity.amount) * weight;
    }, 0);
    return {
      openDeals: open.length,
      weightedPipeline: weighted,
      weightedPipelineLabel: formatMoney(weighted),
    };
  },

  async listFollowUps(auth: AuthContext) {
    const followUps = await prisma.followUp.findMany({
      where: canManageAll(auth.role) ? {} : { ownerId: auth.userId },
      include: {
        owner: { select: { firstName: true, lastName: true } },
      },
      orderBy: { due: 'asc' },
    });
    return {
      followUps: followUps.map(followUpItem),
      total: followUps.length,
      page: 1,
      limit: followUps.length,
      stats: {
        dueThisWeek: followUps.filter(
          (followUp) =>
            followUp.status !== 'COMPLETED' &&
            followUp.due >= thisWeekStart() &&
            followUp.due < nextWeekStart(),
        ).length,
        completed: followUps.filter((followUp) => followUp.status === 'COMPLETED').length,
      },
    };
  },

  async createFollowUp(auth: AuthContext, input: FollowUpInput) {
    const followUp = await prisma.followUp.create({
      data: {
        activityCode: code('FU'),
        subject: input.subject,
        related: input.related,
        relatedType: 'OTHER',
        type: input.type,
        due: parseDate(input.due),
        ownerId: auth.userId,
        status: input.status ?? 'PENDING',
      },
      include: {
        owner: { select: { firstName: true, lastName: true } },
      },
    });
    return followUpItem(followUp);
  },

  async updateFollowUp(auth: AuthContext, id: string, input: Partial<FollowUpInput>) {
    const existing = await prisma.followUp.findFirst({
      where: {
        id,
        ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
      },
      select: { id: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Follow-up not found');
    }
    const followUp = await prisma.followUp.update({
      where: { id },
      data: {
        ...(input.subject ? { subject: input.subject } : {}),
        ...(input.related ? { related: input.related } : {}),
        ...(input.type ? { type: input.type } : {}),
        ...(input.due ? { due: parseDate(input.due) } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        owner: { select: { firstName: true, lastName: true } },
      },
    });
    return followUpItem(followUp);
  },

  async deleteFollowUp(auth: AuthContext, id: string): Promise<void> {
    const existing = await prisma.followUp.findFirst({
      where: {
        id,
        ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
      },
      select: { id: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Follow-up not found');
    }
    await prisma.followUp.delete({ where: { id } });
  },

  async followUpStats(auth: AuthContext) {
    const [dueThisWeek, completed] = await Promise.all([
      prisma.followUp.count({
        where: {
          ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
          status: { not: 'COMPLETED' },
          due: {
            gte: thisWeekStart(),
            lt: nextWeekStart(),
          },
        },
      }),
      prisma.followUp.count({
        where: {
          ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
          status: 'COMPLETED',
        },
      }),
    ]);
    return { dueThisWeek, completed };
  },

  async listQuotations(auth: AuthContext) {
    const quotations = await prisma.quotation.findMany({
      where: canManageAll(auth.role) ? {} : { ownerId: auth.userId },
      include: {
        customer: { select: { name: true } },
        owner: { select: { firstName: true, lastName: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      quotations: quotations.map(quotationItem),
      total: quotations.length,
      page: 1,
      limit: quotations.length,
      stats: {
        awaitingResponse: quotations.filter(
          (quotation) => quotation.status === 'SENT',
        ).length,
        acceptedYtd: quotations
          .filter(
            (quotation) =>
              quotation.status === 'ACCEPTED' &&
              quotation.createdAt >= startOfYear(),
          )
          .reduce((total, quotation) => total + Number(quotation.amount), 0),
        acceptedYtdLabel: formatMoney(
          quotations
            .filter(
              (quotation) =>
                quotation.status === 'ACCEPTED' &&
                quotation.createdAt >= startOfYear(),
            )
            .reduce((total, quotation) => total + Number(quotation.amount), 0),
        ),
      },
    };
  },

  async createQuotation(auth: AuthContext, input: QuotationInput) {
    const quotation = await prisma.$transaction(async (tx) => {
      const customerId = await resolveCustomer(tx, input.customer, auth.userId);
      return tx.quotation.create({
        data: {
          quotationNumber: code('QT'),
          customerId,
          amount: input.amount,
          valid: parseDate(input.valid),
          ownerId: auth.userId,
          status: input.status ?? 'DRAFT',
        },
        include: {
          customer: { select: { name: true } },
          owner: { select: { firstName: true, lastName: true } },
        },
      });
    });
    return quotationItem(quotation);
  },

  async updateQuotation(
    auth: AuthContext,
    id: string,
    input: Partial<QuotationInput>,
  ) {
    const existing = await prisma.quotation.findFirst({
      where: {
        id,
        ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
      },
      select: { id: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Quotation not found');
    }

    const quotation = await prisma.$transaction(async (tx) => {
      const customerId = input.customer
        ? await resolveCustomer(tx, input.customer, auth.userId)
        : undefined;
      return tx.quotation.update({
        where: { id },
        data: {
          ...(customerId ? { customerId } : {}),
          ...(input.amount !== undefined ? { amount: input.amount } : {}),
          ...(input.valid ? { valid: parseDate(input.valid) } : {}),
          ...(input.status ? { status: input.status } : {}),
        },
        include: {
          customer: { select: { name: true } },
          owner: { select: { firstName: true, lastName: true } },
        },
      });
    });
    return quotationItem(quotation);
  },

  async deleteQuotation(auth: AuthContext, id: string): Promise<void> {
    const existing = await prisma.quotation.findFirst({
      where: {
        id,
        ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
      },
      select: { id: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Quotation not found');
    }
    await prisma.quotation.delete({ where: { id } });
  },

  async quotationStats(auth: AuthContext) {
    const [awaitingResponse, accepted] = await Promise.all([
      prisma.quotation.count({
        where: {
          ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
          status: 'SENT',
        },
      }),
      prisma.quotation.aggregate({
        where: {
          ...(canManageAll(auth.role) ? {} : { ownerId: auth.userId }),
          status: 'ACCEPTED',
          createdAt: { gte: startOfYear() },
        },
        _sum: { amount: true },
      }),
    ]);
    const acceptedYtd = Number(accepted._sum.amount ?? 0);
    return {
      awaitingResponse,
      acceptedYtd,
      acceptedYtdLabel: formatMoney(acceptedYtd),
    };
  },

  async salesDashboard(auth: AuthContext) {
    const [opportunities, quotations, followUps] = await Promise.all([
      prisma.opportunity.findMany({
        where: canManageAll(auth.role) ? {} : { ownerId: auth.userId },
        include: {
          customer: { select: { name: true } },
        },
        orderBy: { close: 'asc' },
      }),
      prisma.quotation.findMany({
        where: canManageAll(auth.role) ? {} : { ownerId: auth.userId },
        select: { amount: true, status: true, createdAt: true },
      }),
      prisma.followUp.findMany({
        where: canManageAll(auth.role) ? {} : { ownerId: auth.userId },
        select: { due: true, status: true },
      }),
    ]);

    const open = opportunities.filter(
      (opportunity) =>
        opportunity.stage !== 'WON' && opportunity.stage !== 'LOST',
    );
    const pipeline = open.reduce(
      (total, opportunity) => total + Number(opportunity.amount),
      0,
    );
    const wonQuarter = opportunities.filter(
      (opportunity) =>
        opportunity.stage === 'WON' &&
        opportunity.close >= startOfQuarter() &&
        opportunity.close <= endOfQuarter(),
    );
    const wonQuarterValue = wonQuarter.reduce(
      (total, opportunity) => total + Number(opportunity.amount),
      0,
    );
    const quotesInFlight = quotations.filter(
      (quotation) => quotation.status === 'SENT',
    );
    const quotesInFlightAmount = quotesInFlight.reduce(
      (total, quotation) => total + Number(quotation.amount),
      0,
    );
    const followUpsDue = followUps.filter(
      (followUp) =>
        followUp.status !== 'COMPLETED' &&
        followUp.due >= thisWeekStart() &&
        followUp.due < nextWeekStart(),
    ).length;

    const stageCounts = new Map<string, number>();
    for (const opportunity of opportunities) {
      stageCounts.set(
        opportunity.stage,
        (stageCounts.get(opportunity.stage) ?? 0) + 1,
      );
    }
    const trends = [...stageCounts.entries()].map(([label, value]) => ({
      label,
      value: opportunities.length > 0 ? Math.round((value / opportunities.length) * 100) : 0,
    }));

    return {
      stats: {
        pipeline,
        pipelineLabel: formatMoney(pipeline),
        wonThisQuarter: wonQuarterValue,
        wonThisQuarterLabel: formatMoney(wonQuarterValue),
        wonThisQuarterCount: wonQuarter.length,
        wonThisQuarterHint:
          wonQuarter[0]?.name ?? '',
        quotesInFlight: quotesInFlight.length,
        quotesInFlightAmount,
        quotesInFlightAmountLabel: formatMoney(quotesInFlightAmount),
        followUpsDue,
      },
      trends,
      opportunities: opportunities.map((opportunity) => ({
        name: opportunity.name,
        customer: opportunity.customer.name,
        amount: formatMoney(Number(opportunity.amount)),
        stage: opportunity.stage,
      })),
    };
  },
};

function thisWeekStart(): Date {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date;
}

function nextWeekStart(): Date {
  const date = thisWeekStart();
  date.setUTCDate(date.getUTCDate() + 7);
  return date;
}

function startOfYear(): Date {
  const date = new Date();
  return new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
}

function startOfQuarter(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), Math.floor(now.getUTCMonth() / 3) * 3, 1));
}

function endOfQuarter(): Date {
  const start = startOfQuarter();
  return new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 3, 0, 23, 59, 59));
}
