import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export interface AuthContext {
  role: string;
}

interface InvoiceInput {
  customer: string;
  amount: number;
  due: string;
  status?: string;
}

interface PurchaseInput {
  vendor: string;
  item: string;
  amount: number;
  status?: string;
}

interface VendorInput {
  name: string;
  email: string;
  phone: string;
  status?: string;
}

interface PaymentInput {
  party: string;
  type: string;
  method?: string;
  amount: number;
  status?: string;
}

interface ExpenseInput {
  category: string;
  submittedBy: string;
  amount: number;
  status?: string;
}

interface BankingInput {
  account: string;
  type: string;
  balance: number;
  status?: string;
}

interface ChartAccountInput {
  code: string;
  name: string;
  type: string;
  parentCode?: string;
  status?: string;
}

function code(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function fullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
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

function assertFinanceRole(auth: AuthContext): void {
  if (
    auth.role !== 'FINANCE_MANAGER' &&
    auth.role !== 'ADMIN' &&
    auth.role !== 'SUPER_ADMIN'
  ) {
    throw new HttpError(403, 'Not allowed to manage finance data');
  }
}

async function findCustomerByName(name: string) {
  const customers = await prisma.customer.findMany({
    select: { id: true, name: true },
  });
  const customer = customers.find((item) => item.name === name);
  if (!customer) {
    throw new HttpError(404, `Customer "${name}" not found`);
  }
  return customer;
}

async function findVendorByName(name: string) {
  const vendors = await prisma.vendor.findMany({
    select: { id: true, name: true },
  });
  const vendor = vendors.find((item) => item.name === name);
  if (!vendor) {
    throw new HttpError(404, `Vendor "${name}" not found`);
  }
  return vendor;
}

async function findUserByName(name: string) {
  const users = await prisma.user.findMany({
    select: { id: true, firstName: true, lastName: true },
  });
  const user = users.find(
    (item) => fullName(item.firstName, item.lastName) === name,
  );
  if (!user) {
    throw new HttpError(404, `User "${name}" not found`);
  }
  return user;
}

async function findChartAccountByCode(codeValue: string) {
  const account = await prisma.chartAccount.findUnique({
    where: { code: codeValue },
    select: { id: true, code: true },
  });
  if (!account) {
    throw new HttpError(404, `Chart account "${codeValue}" not found`);
  }
  return account;
}

function invoiceItem(invoice: {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customer: { name: string };
  amount: Prisma.Decimal;
  due: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const amount = Number(invoice.amount);
  return {
    id: invoice.id,
    _id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    customer: invoice.customer.name,
    customerId: invoice.customerId,
    amount: formatMoney(amount),
    amountValue: amount,
    due: invoice.due.toISOString().slice(0, 10),
    status: invoice.status,
    createdAt: invoice.createdAt.toISOString(),
    updatedAt: invoice.updatedAt.toISOString(),
  };
}

function purchaseItem(purchase: {
  id: string;
  poNumber: string;
  vendorId: string;
  vendor: { name: string };
  item: string;
  amount: Prisma.Decimal;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const amount = Number(purchase.amount);
  return {
    id: purchase.id,
    _id: purchase.id,
    poNumber: purchase.poNumber,
    vendor: purchase.vendor.name,
    vendorId: purchase.vendorId,
    item: purchase.item,
    amount: formatMoney(amount),
    amountValue: amount,
    status: purchase.status,
    createdAt: purchase.createdAt.toISOString(),
    updatedAt: purchase.updatedAt.toISOString(),
  };
}

function vendorItem(vendor: {
  id: string;
  vendorCode: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: vendor.id,
    _id: vendor.id,
    vendorCode: vendor.vendorCode,
    name: vendor.name,
    email: vendor.email,
    phone: vendor.phone,
    status: vendor.status,
    createdAt: vendor.createdAt.toISOString(),
    updatedAt: vendor.updatedAt.toISOString(),
  };
}

function paymentItem(payment: {
  id: string;
  paymentNumber: string;
  party: string;
  type: string;
  method: string | null;
  amount: Prisma.Decimal;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const amount = Number(payment.amount);
  return {
    id: payment.id,
    _id: payment.id,
    paymentNumber: payment.paymentNumber,
    party: payment.party,
    type: payment.type,
    method: payment.method ?? '',
    amount: formatMoney(amount),
    amountValue: amount,
    status: payment.status,
    createdAt: payment.createdAt.toISOString(),
    updatedAt: payment.updatedAt.toISOString(),
  };
}

function expenseItem(expense: {
  id: string;
  expenseCode: string;
  category: string;
  submittedById: string;
  submittedBy: { firstName: string; lastName: string };
  amount: Prisma.Decimal;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const amount = Number(expense.amount);
  return {
    id: expense.id,
    _id: expense.id,
    expenseCode: expense.expenseCode,
    category: expense.category,
    submittedBy: fullName(expense.submittedBy.firstName, expense.submittedBy.lastName),
    submittedById: expense.submittedById,
    amount: formatMoney(amount),
    amountValue: amount,
    status: expense.status,
    createdAt: expense.createdAt.toISOString(),
    updatedAt: expense.updatedAt.toISOString(),
  };
}

function bankingItem(account: {
  id: string;
  bankCode: string;
  account: string;
  type: string;
  balance: Prisma.Decimal;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const balance = Number(account.balance);
  return {
    id: account.id,
    _id: account.id,
    bankCode: account.bankCode,
    account: account.account,
    type: account.type,
    balance: formatMoney(balance),
    balanceValue: balance,
    status: account.status,
    createdAt: account.createdAt.toISOString(),
    updatedAt: account.updatedAt.toISOString(),
  };
}

function chartAccountItem(account: {
  id: string;
  code: string;
  name: string;
  type: string;
  parentId: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: account.id,
    code: account.code,
    name: account.name,
    type: account.type,
    parentId: account.parentId,
    status: account.status,
    createdAt: account.createdAt.toISOString(),
    updatedAt: account.updatedAt.toISOString(),
  };
}

export const financeService = {
  async listInvoices(auth: AuthContext) {
    assertFinanceRole(auth);
    const invoices = await prisma.invoice.findMany({
      include: { customer: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const outstanding = invoices
      .filter((item) => item.status !== 'PAID' && item.status !== 'CANCELLED')
      .reduce((sum, item) => sum + Number(item.amount), 0);
    const overdue = invoices.filter(
      (item) =>
        item.status !== 'PAID' &&
        item.status !== 'CANCELLED' &&
        item.due.getTime() < Date.now(),
    );
    return {
      invoices: invoices.map(invoiceItem),
      total: invoices.length,
      page: 1,
      limit: invoices.length,
      stats: {
        outstanding,
        outstandingLabel: formatMoney(outstanding),
        overdue: overdue.reduce((sum, item) => sum + Number(item.amount), 0),
        overdueLabel: formatMoney(
          overdue.reduce((sum, item) => sum + Number(item.amount), 0),
        ),
      },
    };
  },

  async createInvoice(auth: AuthContext, input: InvoiceInput) {
    assertFinanceRole(auth);
    const customer = await findCustomerByName(input.customer);
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: code('INV'),
        customerId: customer.id,
        amount: input.amount,
        due: parseDate(input.due),
        status: input.status ?? 'DRAFT',
      },
      include: { customer: { select: { name: true } } },
    });
    return invoiceItem(invoice);
  },

  async updateInvoice(auth: AuthContext, id: string, input: Partial<InvoiceInput>) {
    assertFinanceRole(auth);
    const customer = input.customer ? await findCustomerByName(input.customer) : undefined;
    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        customerId: customer?.id,
        amount: input.amount,
        due: input.due ? parseDate(input.due) : undefined,
        status: input.status,
      },
      include: { customer: { select: { name: true } } },
    });
    return invoiceItem(invoice);
  },

  async deleteInvoice(auth: AuthContext, id: string) {
    assertFinanceRole(auth);
    await prisma.invoice.delete({ where: { id } });
  },

  async listPurchases(auth: AuthContext) {
    assertFinanceRole(auth);
    const purchases = await prisma.purchase.findMany({
      include: { vendor: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return {
      purchases: purchases.map(purchaseItem),
      total: purchases.length,
      page: 1,
      limit: purchases.length,
      stats: {
        pendingApproval: purchases.filter(
          (item) => item.status === 'PENDING_APPROVAL',
        ).length,
      },
    };
  },

  async createPurchase(auth: AuthContext, input: PurchaseInput) {
    assertFinanceRole(auth);
    const vendor = await findVendorByName(input.vendor);
    const purchase = await prisma.purchase.create({
      data: {
        poNumber: code('PO'),
        vendorId: vendor.id,
        item: input.item,
        amount: input.amount,
        status: input.status ?? 'PENDING_APPROVAL',
      },
      include: { vendor: { select: { name: true } } },
    });
    return purchaseItem(purchase);
  },

  async updatePurchase(auth: AuthContext, id: string, input: Partial<PurchaseInput>) {
    assertFinanceRole(auth);
    const vendor = input.vendor ? await findVendorByName(input.vendor) : undefined;
    const purchase = await prisma.purchase.update({
      where: { id },
      data: {
        vendorId: vendor?.id,
        item: input.item,
        amount: input.amount,
        status: input.status,
      },
      include: { vendor: { select: { name: true } } },
    });
    return purchaseItem(purchase);
  },

  async deletePurchase(auth: AuthContext, id: string) {
    assertFinanceRole(auth);
    await prisma.purchase.delete({ where: { id } });
  },

  async listVendors(auth: AuthContext) {
    assertFinanceRole(auth);
    const vendors = await prisma.vendor.findMany({ orderBy: { name: 'asc' } });
    return {
      vendors: vendors.map(vendorItem),
      total: vendors.length,
      page: 1,
      limit: vendors.length,
      stats: { activeVendors: vendors.filter((item) => item.status === 'ACTIVE').length },
    };
  },

  async createVendor(auth: AuthContext, input: VendorInput) {
    assertFinanceRole(auth);
    const vendor = await prisma.vendor.create({
      data: {
        vendorCode: code('VEN'),
        name: input.name,
        email: input.email,
        phone: input.phone,
        status: input.status ?? 'ACTIVE',
      },
    });
    return vendorItem(vendor);
  },

  async updateVendor(auth: AuthContext, id: string, input: Partial<VendorInput>) {
    assertFinanceRole(auth);
    const vendor = await prisma.vendor.update({
      where: { id },
      data: input,
    });
    return vendorItem(vendor);
  },

  async deleteVendor(auth: AuthContext, id: string) {
    assertFinanceRole(auth);
    await prisma.vendor.delete({ where: { id } });
  },

  async listPayments(auth: AuthContext) {
    assertFinanceRole(auth);
    const payments = await prisma.payment.findMany({ orderBy: { createdAt: 'desc' } });
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const completedToday = payments.filter(
      (item) => item.status === 'COMPLETED' && item.createdAt >= today,
    );
    const amount = completedToday.reduce((sum, item) => sum + Number(item.amount), 0);
    return {
      payments: payments.map(paymentItem),
      total: payments.length,
      page: 1,
      limit: payments.length,
      stats: {
        completedToday: completedToday.length,
        completedTodayLabel: formatMoney(amount),
      },
    };
  },

  async createPayment(auth: AuthContext, input: PaymentInput) {
    assertFinanceRole(auth);
    const payment = await prisma.payment.create({
      data: {
        paymentNumber: code('PAY'),
        party: input.party,
        type: input.type,
        method: input.method,
        amount: input.amount,
        status: input.status ?? 'COMPLETED',
      },
    });
    return paymentItem(payment);
  },

  async updatePayment(auth: AuthContext, id: string, input: Partial<PaymentInput>) {
    assertFinanceRole(auth);
    const payment = await prisma.payment.update({ where: { id }, data: input });
    return paymentItem(payment);
  },

  async deletePayment(auth: AuthContext, id: string) {
    assertFinanceRole(auth);
    await prisma.payment.delete({ where: { id } });
  },

  async listExpenses(auth: AuthContext) {
    assertFinanceRole(auth);
    const expenses = await prisma.expense.findMany({
      include: { submittedBy: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const pending = expenses.filter((item) => item.status === 'SUBMITTED');
    const amount = pending.reduce((sum, item) => sum + Number(item.amount), 0);
    return {
      expenses: expenses.map(expenseItem),
      total: expenses.length,
      page: 1,
      limit: expenses.length,
      stats: { pending: pending.length, pendingLabel: formatMoney(amount) },
    };
  },

  async createExpense(auth: AuthContext, input: ExpenseInput) {
    assertFinanceRole(auth);
    const submittedBy = await findUserByName(input.submittedBy);
    const expense = await prisma.expense.create({
      data: {
        expenseCode: code('EXP'),
        category: input.category,
        submittedById: submittedBy.id,
        amount: input.amount,
        status: input.status ?? 'SUBMITTED',
      },
      include: { submittedBy: { select: { firstName: true, lastName: true } } },
    });
    return expenseItem(expense);
  },

  async updateExpense(auth: AuthContext, id: string, input: Partial<ExpenseInput>) {
    assertFinanceRole(auth);
    const submittedBy = input.submittedBy
      ? await findUserByName(input.submittedBy)
      : undefined;
    const expense = await prisma.expense.update({
      where: { id },
      data: {
        category: input.category,
        submittedById: submittedBy?.id,
        amount: input.amount,
        status: input.status,
      },
      include: { submittedBy: { select: { firstName: true, lastName: true } } },
    });
    return expenseItem(expense);
  },

  async deleteExpense(auth: AuthContext, id: string) {
    assertFinanceRole(auth);
    await prisma.expense.delete({ where: { id } });
  },

  async listBanking(auth: AuthContext) {
    assertFinanceRole(auth);
    const banking = await prisma.bankAccount.findMany({ orderBy: { account: 'asc' } });
    const cashOnHand = banking
      .filter((item) => item.status === 'ACTIVE')
      .reduce((sum, item) => sum + Number(item.balance), 0);
    return {
      banking: banking.map(bankingItem),
      total: banking.length,
      page: 1,
      limit: banking.length,
      stats: { cashOnHand, cashOnHandLabel: formatMoney(cashOnHand) },
    };
  },

  async createBanking(auth: AuthContext, input: BankingInput) {
    assertFinanceRole(auth);
    const account = await prisma.bankAccount.create({
      data: {
        bankCode: code('BANK'),
        account: input.account,
        type: input.type,
        balance: input.balance,
        status: input.status ?? 'ACTIVE',
      },
    });
    return bankingItem(account);
  },

  async updateBanking(auth: AuthContext, id: string, input: Partial<BankingInput>) {
    assertFinanceRole(auth);
    const account = await prisma.bankAccount.update({ where: { id }, data: input });
    return bankingItem(account);
  },

  async deleteBanking(auth: AuthContext, id: string) {
    assertFinanceRole(auth);
    await prisma.bankAccount.delete({ where: { id } });
  },

  async listChartAccounts(auth: AuthContext) {
    assertFinanceRole(auth);
    const accounts = await prisma.chartAccount.findMany({
      orderBy: [{ parentId: 'asc' }, { code: 'asc' }],
    });
    return {
      accounts: accounts.map(chartAccountItem),
      total: accounts.length,
      page: 1,
      limit: accounts.length,
    };
  },

  async createChartAccount(auth: AuthContext, input: ChartAccountInput) {
    assertFinanceRole(auth);
    const parent = input.parentCode
      ? await findChartAccountByCode(input.parentCode)
      : undefined;
    const account = await prisma.chartAccount.create({
      data: {
        code: input.code,
        name: input.name,
        type: input.type,
        parentId: parent?.id,
        status: input.status ?? 'ACTIVE',
      },
    });
    return chartAccountItem(account);
  },

  async updateChartAccount(
    auth: AuthContext,
    id: string,
    input: Partial<ChartAccountInput>,
  ) {
    assertFinanceRole(auth);
    const parent = input.parentCode
      ? await findChartAccountByCode(input.parentCode)
      : undefined;
    const account = await prisma.chartAccount.update({
      where: { id },
      data: {
        code: input.code,
        name: input.name,
        type: input.type,
        parentId: parent?.id,
        status: input.status,
      },
    });
    return chartAccountItem(account);
  },

  async deleteChartAccount(auth: AuthContext, id: string) {
    assertFinanceRole(auth);
    await prisma.chartAccount.delete({ where: { id } });
  },

  async financeDashboard(auth: AuthContext) {
    assertFinanceRole(auth);
    const [banking, invoices, purchases, expenses] = await Promise.all([
      prisma.bankAccount.findMany(),
      prisma.invoice.findMany({
        include: { customer: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.purchase.findMany(),
      prisma.expense.findMany(),
    ]);
    const cashOnHand = banking
      .filter((item) => item.status === 'ACTIVE')
      .reduce((sum, item) => sum + Number(item.balance), 0);
    const outstandingInvoices = invoices.filter(
      (item) => item.status !== 'PAID' && item.status !== 'CANCELLED',
    );
    const arOutstanding = outstandingInvoices.reduce(
      (sum, item) => sum + Number(item.amount),
      0,
    );
    const overdueCount = outstandingInvoices.filter(
      (item) => item.due.getTime() < Date.now(),
    ).length;
    const pendingPurchases = purchases.filter(
      (item) => item.status === 'PENDING_APPROVAL',
    );
    const apPending = pendingPurchases.reduce(
      (sum, item) => sum + Number(item.amount),
      0,
    );
    const pendingExpenses = expenses.filter((item) => item.status === 'SUBMITTED');
    const expensesPending = pendingExpenses.reduce(
      (sum, item) => sum + Number(item.amount),
      0,
    );
    return {
      stats: {
        cashOnHand,
        cashOnHandLabel: formatMoney(cashOnHand),
        bankAccountCount: banking.length,
        arOutstanding,
        arOutstandingLabel: formatMoney(arOutstanding),
        overdueCount,
        apPending,
        apPendingLabel: formatMoney(apPending),
        apPendingHint: `${pendingPurchases.length} pending`,
        expensesPending,
        expensesPendingLabel: formatMoney(expensesPending),
        expensesPendingHint: `${pendingExpenses.length} pending`,
      },
      trends: [
        { label: 'Outstanding', value: outstandingInvoices.length },
        { label: 'Overdue', value: overdueCount },
        { label: 'Pending AP', value: pendingPurchases.length },
        { label: 'Pending expenses', value: pendingExpenses.length },
      ],
      invoices: invoices.slice(0, 10).map((invoice) => ({
        id: invoice.id,
        party: invoice.customer.name,
        amount: formatMoney(Number(invoice.amount)),
        status: invoice.status,
      })),
    };
  },
};
