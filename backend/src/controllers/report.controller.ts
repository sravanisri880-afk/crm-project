import type { RequestHandler } from 'express';
import { reportService } from '../services/report.service.js';
import { HttpError } from '../utils/httpError.js';
import { customReportQuerySchema } from '../validators/report.validator.js';

function requireAuth(request: Parameters<RequestHandler>[0]) {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user;
}

export const reportController = {
  overviewDashboard: (async (request, response) => {
    requireAuth(request);
    response.json({
      success: true,
      data: await reportService.overviewDashboard(),
    });
  }) satisfies RequestHandler,

  customReportPreview: (async (request, response) => {
    requireAuth(request);
    const parsed = customReportQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid report query', parsed.error.flatten());
    }
    response.json({
      success: true,
      data: await reportService.customReportPreview(parsed.data),
    });
  }) satisfies RequestHandler,
};
