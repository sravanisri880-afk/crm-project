import { Router } from 'express';
import { hrController } from '../controllers/hr.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  attendanceSchema,
  attendanceUpdateSchema,
  departmentSchema,
  departmentUpdateSchema,
  payrollSchema,
  payrollUpdateSchema,
  recruitmentSchema,
  recruitmentUpdateSchema,
  salarySlipSchema,
  salarySlipUpdateSchema,
} from '../validators/hr.validator.js';

export const hrRouter = Router();

hrRouter.use(authenticate);

hrRouter.get('/departments', hrController.listDepartments);
hrRouter.get('/departments/statistics', hrController.departmentStats);
hrRouter.post('/departments', validateRequest(departmentSchema), hrController.createDepartment);
hrRouter.put(
  '/departments/:id',
  validateRequest(departmentUpdateSchema),
  hrController.updateDepartment,
);
hrRouter.delete('/departments/:id', hrController.deleteDepartment);

hrRouter.get('/attendance', hrController.listAttendance);
hrRouter.get('/attendance/statistics', hrController.attendanceStats);
hrRouter.post('/attendance', validateRequest(attendanceSchema), hrController.createAttendance);
hrRouter.put(
  '/attendance/:id',
  validateRequest(attendanceUpdateSchema),
  hrController.updateAttendance,
);
hrRouter.delete('/attendance/:id', hrController.deleteAttendance);

hrRouter.get('/payroll', hrController.listPayroll);
hrRouter.get('/payroll/statistics', hrController.payrollStats);
hrRouter.post('/payroll', validateRequest(payrollSchema), hrController.createPayroll);
hrRouter.put('/payroll/:id', validateRequest(payrollUpdateSchema), hrController.updatePayroll);
hrRouter.delete('/payroll/:id', hrController.deletePayroll);

hrRouter.get('/salary-slips', hrController.listSalarySlips);
hrRouter.get('/salary-slips/statistics', hrController.salarySlipStats);
hrRouter.post(
  '/salary-slips',
  validateRequest(salarySlipSchema),
  hrController.createSalarySlip,
);
hrRouter.put(
  '/salary-slips/:id',
  validateRequest(salarySlipUpdateSchema),
  hrController.updateSalarySlip,
);
hrRouter.delete('/salary-slips/:id', hrController.deleteSalarySlip);

hrRouter.get('/recruitment', hrController.listRecruitment);
hrRouter.get('/recruitment/statistics', hrController.recruitmentStats);
hrRouter.post(
  '/recruitment',
  validateRequest(recruitmentSchema),
  hrController.createRecruitment,
);
hrRouter.put(
  '/recruitment/:id',
  validateRequest(recruitmentUpdateSchema),
  hrController.updateRecruitment,
);
hrRouter.delete('/recruitment/:id', hrController.deleteRecruitment);

hrRouter.get('/dashboards/hr', hrController.hrDashboard);
