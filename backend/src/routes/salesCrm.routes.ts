import { Router } from 'express';
import { salesCrmController } from '../controllers/salesCrm.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  customerSchema,
  customerUpdateSchema,
  followUpSchema,
  followUpUpdateSchema,
  opportunitySchema,
  opportunityUpdateSchema,
  quotationSchema,
  quotationUpdateSchema,
} from '../validators/salesCrm.validator.js';

export const salesCrmRouter = Router();

salesCrmRouter.use(authenticate);

salesCrmRouter.get('/customers', salesCrmController.listCustomers);
salesCrmRouter.get('/customers/statistics', salesCrmController.customerStats);
salesCrmRouter.post(
  '/customers',
  validateRequest(customerSchema),
  salesCrmController.createCustomer,
);
salesCrmRouter.put(
  '/customers/:id',
  validateRequest(customerUpdateSchema),
  salesCrmController.updateCustomer,
);
salesCrmRouter.delete('/customers/:id', salesCrmController.deleteCustomer);

salesCrmRouter.get('/opportunities', salesCrmController.listOpportunities);
salesCrmRouter.get('/opportunities/statistics', salesCrmController.opportunityStats);
salesCrmRouter.post(
  '/opportunities',
  validateRequest(opportunitySchema),
  salesCrmController.createOpportunity,
);
salesCrmRouter.put(
  '/opportunities/:id',
  validateRequest(opportunityUpdateSchema),
  salesCrmController.updateOpportunity,
);
salesCrmRouter.delete('/opportunities/:id', salesCrmController.deleteOpportunity);

salesCrmRouter.get('/follow-ups', salesCrmController.listFollowUps);
salesCrmRouter.get('/follow-ups/statistics', salesCrmController.followUpStats);
salesCrmRouter.post(
  '/follow-ups',
  validateRequest(followUpSchema),
  salesCrmController.createFollowUp,
);
salesCrmRouter.put(
  '/follow-ups/:id',
  validateRequest(followUpUpdateSchema),
  salesCrmController.updateFollowUp,
);
salesCrmRouter.delete('/follow-ups/:id', salesCrmController.deleteFollowUp);

salesCrmRouter.get('/quotations', salesCrmController.listQuotations);
salesCrmRouter.get('/quotations/statistics', salesCrmController.quotationStats);
salesCrmRouter.post(
  '/quotations',
  validateRequest(quotationSchema),
  salesCrmController.createQuotation,
);
salesCrmRouter.put(
  '/quotations/:id',
  validateRequest(quotationUpdateSchema),
  salesCrmController.updateQuotation,
);
salesCrmRouter.delete('/quotations/:id', salesCrmController.deleteQuotation);

salesCrmRouter.get('/dashboards/sales', salesCrmController.salesDashboard);
