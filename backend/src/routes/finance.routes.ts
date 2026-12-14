import { Router } from 'express';
import { financeController } from '../controllers/finance.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  bankingSchema,
  bankingUpdateSchema,
  chartAccountSchema,
  chartAccountUpdateSchema,
  expenseSchema,
  expenseUpdateSchema,
  invoiceSchema,
  invoiceUpdateSchema,
  paymentSchema,
  paymentUpdateSchema,
  purchaseSchema,
  purchaseUpdateSchema,
  vendorSchema,
  vendorUpdateSchema,
} from '../validators/finance.validator.js';

export const financeRouter = Router();

financeRouter.use(authenticate);

financeRouter.get('/invoices', financeController.listInvoices);
financeRouter.get('/invoices/statistics', financeController.invoiceStats);
financeRouter.post('/invoices', validateRequest(invoiceSchema), financeController.createInvoice);
financeRouter.put(
  '/invoices/:id',
  validateRequest(invoiceUpdateSchema),
  financeController.updateInvoice,
);
financeRouter.delete('/invoices/:id', financeController.deleteInvoice);

financeRouter.get('/purchases', financeController.listPurchases);
financeRouter.get('/purchases/statistics', financeController.purchaseStats);
financeRouter.post(
  '/purchases',
  validateRequest(purchaseSchema),
  financeController.createPurchase,
);
financeRouter.put(
  '/purchases/:id',
  validateRequest(purchaseUpdateSchema),
  financeController.updatePurchase,
);
financeRouter.delete('/purchases/:id', financeController.deletePurchase);

financeRouter.get('/vendors', financeController.listVendors);
financeRouter.get('/vendors/statistics', financeController.vendorStats);
financeRouter.post('/vendors', validateRequest(vendorSchema), financeController.createVendor);
financeRouter.put(
  '/vendors/:id',
  validateRequest(vendorUpdateSchema),
  financeController.updateVendor,
);
financeRouter.delete('/vendors/:id', financeController.deleteVendor);

financeRouter.get('/payments', financeController.listPayments);
financeRouter.get('/payments/statistics', financeController.paymentStats);
financeRouter.post('/payments', validateRequest(paymentSchema), financeController.createPayment);
financeRouter.put(
  '/payments/:id',
  validateRequest(paymentUpdateSchema),
  financeController.updatePayment,
);
financeRouter.delete('/payments/:id', financeController.deletePayment);

financeRouter.get('/expenses', financeController.listExpenses);
financeRouter.get('/expenses/statistics', financeController.expenseStats);
financeRouter.post('/expenses', validateRequest(expenseSchema), financeController.createExpense);
financeRouter.put(
  '/expenses/:id',
  validateRequest(expenseUpdateSchema),
  financeController.updateExpense,
);
financeRouter.delete('/expenses/:id', financeController.deleteExpense);

financeRouter.get('/banking', financeController.listBanking);
financeRouter.get('/banking/statistics', financeController.bankingStats);
financeRouter.post('/banking', validateRequest(bankingSchema), financeController.createBanking);
financeRouter.put(
  '/banking/:id',
  validateRequest(bankingUpdateSchema),
  financeController.updateBanking,
);
financeRouter.delete('/banking/:id', financeController.deleteBanking);

financeRouter.get('/chart-of-accounts', financeController.listChartAccounts);
financeRouter.post(
  '/chart-of-accounts',
  validateRequest(chartAccountSchema),
  financeController.createChartAccount,
);
financeRouter.put(
  '/chart-of-accounts/:id',
  validateRequest(chartAccountUpdateSchema),
  financeController.updateChartAccount,
);
financeRouter.delete('/chart-of-accounts/:id', financeController.deleteChartAccount);

financeRouter.get('/dashboards/finance', financeController.financeDashboard);
