import type { RequestHandler } from 'express';
import { workflowService } from '../services/workflow.service.js';
import { HttpError } from '../utils/httpError.js';
import { myLeaveQuerySchema } from '../validators/workflow.validator.js';
import { ticketAssignmentStatusSchema } from '../validators/workflow.validator.js';

function requireUserId(request: Parameters<RequestHandler>[0]): string {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user.userId;
}

function requireRequestUser(request: Parameters<RequestHandler>[0]) {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user;
}

export const workflowController = {
  listUsers: (async (_request, response) => {
    response.json({
      success: true,
      data: await workflowService.listUsers(),
    });
  }) satisfies RequestHandler,

  taskAssignmentAssigneeOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        assignees:
          await workflowService.listTaskAssignmentAssigneeOptions(),
      },
    });
  }) satisfies RequestHandler,

  activeUserOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        users: await workflowService.listActiveUserOptions(),
      },
    });
  }) satisfies RequestHandler,

  salesOwnerOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        owners: await workflowService.listSalesOwnerOptions(),
      },
    });
  }) satisfies RequestHandler,

  listTaskAssignments: (async (_request, response) => {
    response.json({
      success: true,
      data: await workflowService.listTaskAssignments(),
    });
  }) satisfies RequestHandler,

  createTaskAssignment: (async (request, response) => {
    const assignment = await workflowService.createTaskAssignment(
      requireUserId(request),
      request.body,
    );
    response.status(201).json({
      success: true,
      data: { taskAssignment: assignment },
    });
  }) satisfies RequestHandler,

  listTickets: (async (request, response) => {
    response.json({
      success: true,
      data: await workflowService.listTickets(requireRequestUser(request)),
    });
  }) satisfies RequestHandler,

  ticketStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await workflowService.ticketStats(requireRequestUser(request)),
      },
    });
  }) satisfies RequestHandler,

  ticketEmployeeOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        employees: await workflowService.ticketEmployeeOptions(),
      },
    });
  }) satisfies RequestHandler,

  ticketAssignmentEmployeeOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        employees: await workflowService.ticketEmployeeOptions(),
      },
    });
  }) satisfies RequestHandler,

  ticketProjectOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        projects: await workflowService.ticketProjectOptions(),
      },
    });
  }) satisfies RequestHandler,

  createTicket: (async (request, response) => {
    const ticket = await workflowService.createTicket(
      requireRequestUser(request),
      request.body,
    );
    response.status(201).json({
      success: true,
      data: { ticket },
    });
  }) satisfies RequestHandler,

  deleteTicket: (async (request, response) => {
    await workflowService.deleteTicket(
      requireRequestUser(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  updateTicket: (async (request, response) => {
    const ticket = await workflowService.updateTicket(
      requireRequestUser(request),
      String(request.params.id),
      request.body,
    );
    response.json({
      success: true,
      data: { ticket },
    });
  }) satisfies RequestHandler,

  listTicketAssignments: (async (request, response) => {
    response.json({
      success: true,
      data: await workflowService.listTicketAssignments(requireRequestUser(request)),
    });
  }) satisfies RequestHandler,

  ticketAssignmentStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await workflowService.ticketAssignmentStats(
          requireRequestUser(request),
        ),
      },
    });
  }) satisfies RequestHandler,

  createTicketAssignment: (async (request, response) => {
    const assignment = await workflowService.createTicketAssignment(
      requireRequestUser(request),
      request.body,
    );
    response.status(201).json({
      success: true,
      data: { ticketAssignment: assignment },
    });
  }) satisfies RequestHandler,

  deleteTicketAssignment: (async (request, response) => {
    await workflowService.deleteTicketAssignment(
      requireRequestUser(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  updateTicketAssignment: (async (request, response) => {
    const parsed = ticketAssignmentStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid request data', parsed.error.flatten());
    }
    const assignment = await workflowService.updateTicketAssignment(
      requireRequestUser(request),
      String(request.params.id),
      parsed.data,
    );
    response.json({
      success: true,
      data: { ticketAssignment: assignment },
    });
  }) satisfies RequestHandler,

  listMyLeave: (async (request, response) => {
    const parsed = myLeaveQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw new HttpError(400, 'Invalid query parameters', parsed.error.flatten());
    }
    response.json({
      success: true,
      data: await workflowService.listMyLeave(
        requireRequestUser(request),
        parsed.data.statusGroup,
      ),
    });
  }) satisfies RequestHandler,

  myLeaveStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await workflowService.myLeaveStats(requireRequestUser(request)),
      },
    });
  }) satisfies RequestHandler,

  createMyLeave: (async (request, response) => {
    const leave = await workflowService.createMyLeave(
      requireUserId(request),
      request.body,
    );
    response.status(201).json({
      success: true,
      data: { myLeaveRequest: leave },
    });
  }) satisfies RequestHandler,

  updateMyLeave: (async (request, response) => {
    const leave = await workflowService.updateMyLeave(
      requireRequestUser(request),
      String(request.params.id),
      request.body,
    );
    response.json({
      success: true,
      data: { myLeaveRequest: leave },
    });
  }) satisfies RequestHandler,

  deleteMyLeave: (async (request, response) => {
    await workflowService.deleteMyLeave(
      requireRequestUser(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  approveMyLeave: (async (request, response) => {
    const leave = await workflowService.approveMyLeave(
      requireRequestUser(request),
      String(request.params.id),
    );
    response.json({
      success: true,
      data: { myLeaveRequest: leave },
    });
  }) satisfies RequestHandler,

  revertMyLeave: (async (request, response) => {
    await workflowService.revertMyLeave(
      requireRequestUser(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listLeave: (async (request, response) => {
    response.json({
      success: true,
      data: await workflowService.listLeave(requireRequestUser(request)),
    });
  }) satisfies RequestHandler,

  leaveStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await workflowService.leaveStats(requireRequestUser(request)),
      },
    });
  }) satisfies RequestHandler,

  listEmployees: (async (request, response) => {
    response.json({
      success: true,
      data: await workflowService.listEmployees(requireRequestUser(request)),
    });
  }) satisfies RequestHandler,

  createEmployee: (async (request, response) => {
    const result = await workflowService.createEmployee(
      requireRequestUser(request),
      request.body,
    );
    response.status(201).json({
      success: true,
      data: result,
    });
  }) satisfies RequestHandler,

  createLeave: (async (request, response) => {
    const leave = await workflowService.createLeave(
      requireRequestUser(request),
      request.body,
    );
    response.status(201).json({
      success: true,
      data: { leaveRequest: leave },
    });
  }) satisfies RequestHandler,

  updateLeave: (async (request, response) => {
    const leave = await workflowService.updateLeave(
      requireRequestUser(request),
      String(request.params.id),
      request.body,
    );
    response.json({
      success: true,
      data: { leaveRequest: leave },
    });
  }) satisfies RequestHandler,

  deleteLeave: (async (request, response) => {
    await workflowService.deleteLeave(
      requireRequestUser(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,
};
