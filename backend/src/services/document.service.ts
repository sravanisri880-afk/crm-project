import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export interface AuthContext {
  role: string;
}

interface ContractInput {
  name: string;
  party: string;
  type?: string;
  expires: string;
  status?: string;
}

interface OfferInput {
  name: string;
  customer: string;
  amount: number;
  status?: string;
}

function code(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function formatMoney(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

function parseDate(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, 'Invalid date');
  }
  return date;
}

function assertDocumentRole(auth: AuthContext): void {
  if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
    throw new HttpError(403, 'Not allowed to manage document data');
  }
}

async function findCustomerByName(name: string) {
  const customer = await prisma.customer.findFirst({
    where: { name },
    select: { id: true, name: true },
  });
  if (!customer) {
    throw new HttpError(404, `Customer "${name}" not found`);
  }
  return customer;
}

function contractItem(contract: {
  id: string;
  documentCode: string;
  name: string;
  party: string;
  type: string | null;
  expires: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: contract.id,
    _id: contract.id,
    documentCode: contract.documentCode,
    name: contract.name,
    party: contract.party,
    type: contract.type ?? '',
    expires: contract.expires.toISOString().slice(0, 10),
    status: contract.status,
    createdAt: contract.createdAt.toISOString(),
    updatedAt: contract.updatedAt.toISOString(),
  };
}

function offerItem(offer: {
  id: string;
  documentCode: string;
  name: string;
  customerId: string;
  customer: { name: string };
  amount: Prisma.Decimal;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const amount = Number(offer.amount);
  return {
    id: offer.id,
    _id: offer.id,
    documentCode: offer.documentCode,
    name: offer.name,
    customer: offer.customer.name,
    customerId: offer.customerId,
    amount: formatMoney(amount),
    amountValue: amount,
    status: offer.status,
    createdAt: offer.createdAt.toISOString(),
    updatedAt: offer.updatedAt.toISOString(),
  };
}

export const documentService = {
  async listContracts(auth: AuthContext) {
    assertDocumentRole(auth);
    const contracts = await prisma.contract.findMany({
      orderBy: { expires: 'asc' },
    });
    return {
      contracts: contracts.map(contractItem),
      total: contracts.length,
      page: 1,
      limit: contracts.length,
      stats: {
        active: contracts.filter((contract) => contract.status === 'ACTIVE').length,
      },
    };
  },

  async createContract(auth: AuthContext, input: ContractInput) {
    assertDocumentRole(auth);
    const contract = await prisma.contract.create({
      data: {
        documentCode: code('CON'),
        name: input.name,
        party: input.party,
        type: input.type,
        expires: parseDate(input.expires),
        status: input.status ?? 'ACTIVE',
      },
    });
    return contractItem(contract);
  },

  async updateContract(
    auth: AuthContext,
    id: string,
    input: Partial<ContractInput>,
  ) {
    assertDocumentRole(auth);
    const contract = await prisma.contract.update({
      where: { id },
      data: {
        name: input.name,
        party: input.party,
        type: input.type,
        expires: input.expires ? parseDate(input.expires) : undefined,
        status: input.status,
      },
    });
    return contractItem(contract);
  },

  async deleteContract(auth: AuthContext, id: string) {
    assertDocumentRole(auth);
    await prisma.contract.delete({ where: { id } });
  },

  async listOffers(auth: AuthContext) {
    assertDocumentRole(auth);
    const offers = await prisma.offer.findMany({
      include: { customer: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return {
      offers: offers.map(offerItem),
      total: offers.length,
      page: 1,
      limit: offers.length,
      stats: {
        inFlight: offers.filter((offer) =>
          ['DRAFT', 'SENT', 'PENDING'].includes(offer.status),
        ).length,
      },
    };
  },

  async createOffer(auth: AuthContext, input: OfferInput) {
    assertDocumentRole(auth);
    const customer = await findCustomerByName(input.customer);
    const offer = await prisma.offer.create({
      data: {
        documentCode: code('OFF'),
        name: input.name,
        customerId: customer.id,
        amount: input.amount,
        status: input.status ?? 'DRAFT',
      },
      include: { customer: { select: { name: true } } },
    });
    return offerItem(offer);
  },

  async updateOffer(auth: AuthContext, id: string, input: Partial<OfferInput>) {
    assertDocumentRole(auth);
    const customer = input.customer
      ? await findCustomerByName(input.customer)
      : undefined;
    const offer = await prisma.offer.update({
      where: { id },
      data: {
        name: input.name,
        customerId: customer?.id,
        amount: input.amount,
        status: input.status,
      },
      include: { customer: { select: { name: true } } },
    });
    return offerItem(offer);
  },

  async deleteOffer(auth: AuthContext, id: string) {
    assertDocumentRole(auth);
    await prisma.offer.delete({ where: { id } });
  },
};
