import type { RequestHandler } from 'express';
import { salesCrmService } from '../services/salesCrm.service.js';
import { HttpError } from '../utils/httpError.js';

function requireAuth(request: Parameters<RequestHandler>[0]) {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user;
}

export const salesCrmController = {
  listCustomers: (async (request, response) => {
    response.json({
      success: true,
      data: await salesCrmService.listCustomers(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  customerStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await salesCrmService.customerStats(requireAuth(request)),
      },
    });
  }) satisfies RequestHandler,

  createCustomer: (async (request, response) => {
    const customer = await salesCrmService.createCustomer(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { customer } });
  }) satisfies RequestHandler,

  updateCustomer: (async (request, response) => {
    const customer = await salesCrmService.updateCustomer(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { customer } });
  }) satisfies RequestHandler,

  deleteCustomer: (async (request, response) => {
    await salesCrmService.deleteCustomer(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listOpportunities: (async (request, response) => {
    response.json({
      success: true,
      data: await salesCrmService.listOpportunities(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  opportunityStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await salesCrmService.opportunityStats(requireAuth(request)),
      },
    });
  }) satisfies RequestHandler,

  createOpportunity: (async (request, response) => {
    const opportunity = await salesCrmService.createOpportunity(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { opportunity } });
  }) satisfies RequestHandler,

  updateOpportunity: (async (request, response) => {
    const opportunity = await salesCrmService.updateOpportunity(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { opportunity } });
  }) satisfies RequestHandler,

  deleteOpportunity: (async (request, response) => {
    await salesCrmService.deleteOpportunity(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listFollowUps: (async (request, response) => {
    response.json({
      success: true,
      data: await salesCrmService.listFollowUps(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  followUpStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await salesCrmService.followUpStats(requireAuth(request)),
      },
    });
  }) satisfies RequestHandler,

  createFollowUp: (async (request, response) => {
    const followUp = await salesCrmService.createFollowUp(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { followUp } });
  }) satisfies RequestHandler,

  updateFollowUp: (async (request, response) => {
    const followUp = await salesCrmService.updateFollowUp(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { followUp } });
  }) satisfies RequestHandler,

  deleteFollowUp: (async (request, response) => {
    await salesCrmService.deleteFollowUp(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listQuotations: (async (request, response) => {
    response.json({
      success: true,
      data: await salesCrmService.listQuotations(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  quotationStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await salesCrmService.quotationStats(requireAuth(request)),
      },
    });
  }) satisfies RequestHandler,

  createQuotation: (async (request, response) => {
    const quotation = await salesCrmService.createQuotation(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { quotation } });
  }) satisfies RequestHandler,

  updateQuotation: (async (request, response) => {
    const quotation = await salesCrmService.updateQuotation(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { quotation } });
  }) satisfies RequestHandler,

  deleteQuotation: (async (request, response) => {
    await salesCrmService.deleteQuotation(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  salesDashboard: (async (request, response) => {
    response.json({
      success: true,
      data: await salesCrmService.salesDashboard(requireAuth(request)),
    });
  }) satisfies RequestHandler,
};
