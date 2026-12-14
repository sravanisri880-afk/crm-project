import type { RequestHandler } from 'express';
import { timesheetService } from '../services/timesheet.service.js';
import { HttpError } from '../utils/httpError.js';
import {
  timesheetApprovalsSchema,
  timesheetWeekActionSchema,
} from '../validators/timesheet.validator.js';

function requireRequestUser(request: Parameters<RequestHandler>[0]): {
  userId: string;
  role: string;
} {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user;
}

export const timesheetController = {
  list: (async (request, response) => {
    const user = requireRequestUser(request);
    const result = await timesheetService.list(user.userId, user.role);
    response.json({
      success: true,
      data: {
        myTimesheets: result.myTimesheets,
        total: result.total,
        page: 1,
        limit: result.total,
        stats: {
          hoursThisWeek: result.myTimesheets.reduce(
            (total, item) => total + item.hours,
            0,
          ),
        },
      },
    });
  }) satisfies RequestHandler,

  create: (async (request, response) => {
    const timesheet = await timesheetService.create(
      requireRequestUser(request).userId,
      request.body,
    );
    response.status(201).json({
      success: true,
      data: { myTimesheet: timesheet },
    });
  }) satisfies RequestHandler,

  update: (async (request, response) => {
    const timesheet = await timesheetService.update(
      requireRequestUser(request).userId,
      String(request.params.id),
      request.body,
    );
    response.json({
      success: true,
      data: { myTimesheet: timesheet },
    });
  }) satisfies RequestHandler,

  submit: (async (request, response) => {
    const timesheet = await timesheetService.submit(
      requireRequestUser(request).userId,
      String(request.params.id),
    );
    response.json({
      success: true,
      data: { myTimesheet: timesheet },
    });
  }) satisfies RequestHandler,

  approve: (async (request, response) => {
    const user = requireRequestUser(request);
    if (
      user.role !== 'ADMIN' &&
      user.role !== 'SUPER_ADMIN' &&
      user.role !== 'PROJECT_MANAGER'
    ) {
      throw new HttpError(403, 'Not allowed to approve timesheets');
    }

    const timesheet = await timesheetService.approve(String(request.params.id));
    response.json({
      success: true,
      data: { myTimesheet: timesheet },
    });
  }) satisfies RequestHandler,

  revert: (async (request, response) => {
    const user = requireRequestUser(request);
    if (
      user.role !== 'ADMIN' &&
      user.role !== 'SUPER_ADMIN' &&
      user.role !== 'PROJECT_MANAGER'
    ) {
      throw new HttpError(403, 'Not allowed to revert timesheets');
    }

    const timesheet = await timesheetService.revert(String(request.params.id));
    response.json({
      success: true,
      data: { myTimesheet: timesheet },
    });
  }) satisfies RequestHandler,

  delete: (async (request, response) => {
    await timesheetService.delete(
      requireRequestUser(request).userId,
      String(request.params.id),
    );
    response.json({
      success: true,
      data: undefined,
    });
  }) satisfies RequestHandler,

  projectOptions: (async (request, response) => {
    const projects = await timesheetService.projectOptions(requireRequestUser(request));
    response.json({
      success: true,
      data: { projects },
    });
  }) satisfies RequestHandler,

  listApprovals: (async (request, response) => {
    const parsed = timesheetApprovalsSchema.safeParse(request.query);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid query parameters', parsed.error.flatten());
    }
    const result = await timesheetService.listApprovals(
      requireRequestUser(request),
      parsed.data,
    );
    response.json({
      success: true,
      data: {
        approvals: result.approvals,
        total: result.total,
        page: parsed.data.page,
        limit: parsed.data.limit,
      },
    });
  }) satisfies RequestHandler,

  approveWeek: (async (request, response) => {
    const parsed = timesheetWeekActionSchema.safeParse(request.body);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid request data', parsed.error.flatten());
    }
    await timesheetService.approveWeek(requireRequestUser(request), parsed.data);
    response.json({
      success: true,
      data: {
        approval: {
          id: `${parsed.data.employeeId}:${parsed.data.projectId}:${parsed.data.from}:${parsed.data.to}`,
          status: 'APPROVED',
        },
      },
    });
  }) satisfies RequestHandler,

  revertWeek: (async (request, response) => {
    const parsed = timesheetWeekActionSchema.safeParse(request.body);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid request data', parsed.error.flatten());
    }
    await timesheetService.revertWeek(requireRequestUser(request), parsed.data);
    response.json({
      success: true,
      data: undefined,
    });
  }) satisfies RequestHandler,
};
