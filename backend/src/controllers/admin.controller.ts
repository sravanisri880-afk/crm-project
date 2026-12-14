import type { RequestHandler } from 'express';
import { UserRole } from '@prisma/client';
import { adminService } from '../services/admin.service.js';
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

function roleParam(request: Parameters<RequestHandler>[0]): UserRole {
  const role = String(request.params.role);
  if (!Object.values(UserRole).includes(role as UserRole)) {
    throw new HttpError(400, 'Invalid role');
  }
  return role as UserRole;
}

export const adminController = {
  listUsers: handler(async (auth) => adminService.listUsers(auth)),
  createUser: handler(async (auth, request) => adminService.createUser(auth, request.body)),
  updateUser: handler(async (auth, request) =>
    ({
      user: await adminService.updateUser(auth, String(request.params.id), request.body),
    }),
  ),
  deleteUser: handler(async (auth, request) => {
    await adminService.deleteUser(auth, String(request.params.id));
    return undefined;
  }),

  listCustomFields: handler(async (auth) => adminService.listCustomFields(auth)),
  createCustomField: handler(async (auth, request) => ({
    customField: await adminService.createCustomField(auth, request.body),
  })),
  updateCustomField: handler(async (auth, request) => ({
    customField: await adminService.updateCustomField(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteCustomField: handler(async (auth, request) => {
    await adminService.deleteCustomField(auth, String(request.params.id));
    return undefined;
  }),

  listAudit: handler(async (auth) => adminService.listAudit(auth)),
  getAudit: handler(async (auth, request) =>
    ({ auditLog: await adminService.getAudit(auth, String(request.params.id)) }),
  ),

  listRoles: handler(async (auth) => adminService.listRoles(auth)),
  updateRolePermission: handler(async (auth, request) => ({
    permission: await adminService.updateRolePermission(
      auth,
      roleParam(request),
      request.body,
    ),
  })),

  listWorkflows: handler(async (auth) => adminService.listWorkflows(auth)),
  createWorkflow: handler(async (auth, request) => ({
    workflow: await adminService.createWorkflow(auth, request.body),
  })),
  updateWorkflow: handler(async (auth, request) => ({
    workflow: await adminService.updateWorkflow(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteWorkflow: handler(async (auth, request) => {
    await adminService.deleteWorkflow(auth, String(request.params.id));
    return undefined;
  }),

  listIntegrations: handler(async (auth) => adminService.listIntegrations(auth)),
  updateIntegration: handler(async (auth, request) => ({
    integration: await adminService.updateIntegration(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),

  getSettings: handler(async (auth) => adminService.getSettings(auth)),
  updateSettings: handler(async (auth, request) =>
    adminService.updateSettings(auth, request.body),
  ),
};
