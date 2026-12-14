import type { RequestHandler } from 'express';
import { leadService } from '../services/lead.service.js';
import { HttpError } from '../utils/httpError.js';
import { leadListSchema } from '../validators/lead.validator.js';

function requireAuth(request: Parameters<RequestHandler>[0]) {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user;
}

export const leadController = {
  list: (async (request, response) => {
    const parsed = leadListSchema.safeParse(request.query);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid query parameters', parsed.error.flatten());
    }

    const auth = requireAuth(request);
    const result = await leadService.list(auth, parsed.data);
    response.json({
      success: true,
      data: {
        ...result,
        stats: await leadService.statistics(auth),
      },
    });
  }) satisfies RequestHandler,

  customerOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        customers: await leadService.customerOptions(),
      },
    });
  }) satisfies RequestHandler,

  create: (async (request, response) => {
    const lead = await leadService.create(requireAuth(request), request.body);
    response.status(201).json({
      success: true,
      data: { lead },
    });
  }) satisfies RequestHandler,

  update: (async (request, response) => {
    const lead = await leadService.update(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({
      success: true,
      data: { lead },
    });
  }) satisfies RequestHandler,

  delete: (async (request, response) => {
    await leadService.delete(requireAuth(request), String(request.params.id));
    response.json({
      success: true,
      data: undefined,
    });
  }) satisfies RequestHandler,
};
