import type { RequestHandler } from 'express';
import { financeService } from '../services/finance.service.js';
import { HttpError } from '../utils/httpError.js';

function requireAuth(request: Parameters<RequestHandler>[0]) {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user;
}

function handler(
  action: (
    auth: { role: string },
    request: Parameters<RequestHandler>[0],
  ) => Promise<unknown>,
): RequestHandler {
  return (async (request, response) => {
    response.json({
      success: true,
      data: await action(requireAuth(request), request),
    });
  }) as RequestHandler;
}

export const financeController = {
  listInvoices: handler(async (auth) => financeService.listInvoices(auth)),
  invoiceStats: handler(async (auth) => ({
    stats: (await financeService.listInvoices(auth)).stats,
  })),
  createInvoice: handler(async (auth, request) => ({
    invoice: await financeService.createInvoice(auth, request.body),
  })),
  updateInvoice: handler(async (auth, request) => ({
    invoice: await financeService.updateInvoice(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteInvoice: handler(async (auth, request) => {
    await financeService.deleteInvoice(auth, String(request.params.id));
    return undefined;
  }),

  listPurchases: handler(async (auth) => financeService.listPurchases(auth)),
  purchaseStats: handler(async (auth) => ({
    stats: (await financeService.listPurchases(auth)).stats,
  })),
  createPurchase: handler(async (auth, request) => ({
    purchase: await financeService.createPurchase(auth, request.body),
  })),
  updatePurchase: handler(async (auth, request) => ({
    purchase: await financeService.updatePurchase(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deletePurchase: handler(async (auth, request) => {
    await financeService.deletePurchase(auth, String(request.params.id));
    return undefined;
  }),

  listVendors: handler(async (auth) => financeService.listVendors(auth)),
  vendorStats: handler(async (auth) => ({
    stats: (await financeService.listVendors(auth)).stats,
  })),
  createVendor: handler(async (auth, request) => ({
    vendor: await financeService.createVendor(auth, request.body),
  })),
  updateVendor: handler(async (auth, request) => ({
    vendor: await financeService.updateVendor(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteVendor: handler(async (auth, request) => {
    await financeService.deleteVendor(auth, String(request.params.id));
    return undefined;
  }),

  listPayments: handler(async (auth) => financeService.listPayments(auth)),
  paymentStats: handler(async (auth) => ({
    stats: (await financeService.listPayments(auth)).stats,
  })),
  createPayment: handler(async (auth, request) => ({
    payment: await financeService.createPayment(auth, request.body),
  })),
  updatePayment: handler(async (auth, request) => ({
    payment: await financeService.updatePayment(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deletePayment: handler(async (auth, request) => {
    await financeService.deletePayment(auth, String(request.params.id));
    return undefined;
  }),

  listExpenses: handler(async (auth) => financeService.listExpenses(auth)),
  expenseStats: handler(async (auth) => ({
    stats: (await financeService.listExpenses(auth)).stats,
  })),
  createExpense: handler(async (auth, request) => ({
    expense: await financeService.createExpense(auth, request.body),
  })),
  updateExpense: handler(async (auth, request) => ({
    expense: await financeService.updateExpense(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteExpense: handler(async (auth, request) => {
    await financeService.deleteExpense(auth, String(request.params.id));
    return undefined;
  }),

  listBanking: handler(async (auth) => financeService.listBanking(auth)),
  bankingStats: handler(async (auth) => ({
    stats: (await financeService.listBanking(auth)).stats,
  })),
  createBanking: handler(async (auth, request) => ({
    banking: await financeService.createBanking(auth, request.body),
  })),
  updateBanking: handler(async (auth, request) => ({
    banking: await financeService.updateBanking(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteBanking: handler(async (auth, request) => {
    await financeService.deleteBanking(auth, String(request.params.id));
    return undefined;
  }),

  listChartAccounts: handler(async (auth) => financeService.listChartAccounts(auth)),
  createChartAccount: handler(async (auth, request) => ({
    chartAccount: await financeService.createChartAccount(auth, request.body),
  })),
  updateChartAccount: handler(async (auth, request) => ({
    chartAccount: await financeService.updateChartAccount(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteChartAccount: handler(async (auth, request) => {
    await financeService.deleteChartAccount(auth, String(request.params.id));
    return undefined;
  }),

  financeDashboard: handler(async (auth) => financeService.financeDashboard(auth)),
};
