import type { RequestHandler } from 'express';
import { hrService } from '../services/hr.service.js';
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
    const result = await action(requireAuth(request), request);
    response.json({ success: true, data: result });
  }) as RequestHandler;
}

export const hrController = {
  listDepartments: handler(async (auth) => hrService.listDepartments(auth)),
  departmentStats: handler(async (auth) => ({
    stats: await hrService.departmentStats(auth),
  })),
  createDepartment: handler(async (auth, request) => ({
    department: await hrService.createDepartment(auth, request.body),
  })),
  updateDepartment: handler(async (auth, request) =>
    ({
      department: await hrService.updateDepartment(
        auth,
        String(request.params.id),
        request.body,
      ),
    }),
  ),
  deleteDepartment: handler(async (auth, request) => {
    await hrService.deleteDepartment(auth, String(request.params.id));
    return undefined;
  }),

  listAttendance: handler(async (auth) => hrService.listAttendance(auth)),
  attendanceStats: handler(async (auth) => ({
    stats: await hrService.attendanceStats(auth),
  })),
  createAttendance: handler(async (auth, request) => ({
    attendance: await hrService.createAttendance(auth, request.body),
  })),
  updateAttendance: handler(async (auth, request) =>
    ({
      attendance: await hrService.updateAttendance(
        auth,
        String(request.params.id),
        request.body,
      ),
    }),
  ),
  deleteAttendance: handler(async (auth, request) => {
    await hrService.deleteAttendance(auth, String(request.params.id));
    return undefined;
  }),

  listPayroll: handler(async (auth) => hrService.listPayroll(auth)),
  payrollStats: handler(async (auth) => ({
    stats: await hrService.payrollStats(auth),
  })),
  createPayroll: handler(async (auth, request) => ({
    payrollRun: await hrService.createPayroll(auth, request.body),
  })),
  updatePayroll: handler(async (auth, request) =>
    ({
      payrollRun: await hrService.updatePayroll(
        auth,
        String(request.params.id),
        request.body,
      ),
    }),
  ),
  deletePayroll: handler(async (auth, request) => {
    await hrService.deletePayroll(auth, String(request.params.id));
    return undefined;
  }),

  listSalarySlips: handler(async (auth) => hrService.listSalarySlips(auth)),
  salarySlipStats: handler(async (auth) => ({
    stats: await hrService.salarySlipStats(auth),
  })),
  createSalarySlip: handler(async (auth, request) => ({
    salarySlip: await hrService.createSalarySlip(auth, request.body),
  })),
  updateSalarySlip: handler(async (auth, request) =>
    ({
      salarySlip: await hrService.updateSalarySlip(
        auth,
        String(request.params.id),
        request.body,
      ),
    }),
  ),
  deleteSalarySlip: handler(async (auth, request) => {
    await hrService.deleteSalarySlip(auth, String(request.params.id));
    return undefined;
  }),

  listRecruitment: handler(async (auth) => hrService.listRecruitment(auth)),
  recruitmentStats: handler(async (auth) => ({
    stats: await hrService.recruitmentStats(auth),
  })),
  createRecruitment: handler(async (auth, request) => ({
    jobPosting: await hrService.createRecruitment(auth, request.body),
  })),
  updateRecruitment: handler(async (auth, request) =>
    ({
      jobPosting: await hrService.updateRecruitment(
        auth,
        String(request.params.id),
        request.body,
      ),
    }),
  ),
  deleteRecruitment: handler(async (auth, request) => {
    await hrService.deleteRecruitment(auth, String(request.params.id));
    return undefined;
  }),

  hrDashboard: handler(async (auth) => hrService.hrDashboard(auth)),
};
