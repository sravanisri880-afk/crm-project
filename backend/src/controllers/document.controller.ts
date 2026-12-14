import type { RequestHandler } from 'express';
import { documentService } from '../services/document.service.js';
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

export const documentController = {
  listContracts: handler(async (auth) => documentService.listContracts(auth)),
  contractStats: handler(async (auth) => ({
    stats: (await documentService.listContracts(auth)).stats,
  })),
  createContract: handler(async (auth, request) => ({
    contract: await documentService.createContract(auth, request.body),
  })),
  updateContract: handler(async (auth, request) => ({
    contract: await documentService.updateContract(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteContract: handler(async (auth, request) => {
    await documentService.deleteContract(auth, String(request.params.id));
    return undefined;
  }),

  listOffers: handler(async (auth) => documentService.listOffers(auth)),
  offerStats: handler(async (auth) => ({
    stats: (await documentService.listOffers(auth)).stats,
  })),
  createOffer: handler(async (auth, request) => ({
    offer: await documentService.createOffer(auth, request.body),
  })),
  updateOffer: handler(async (auth, request) => ({
    offer: await documentService.updateOffer(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteOffer: handler(async (auth, request) => {
    await documentService.deleteOffer(auth, String(request.params.id));
    return undefined;
  }),
};
