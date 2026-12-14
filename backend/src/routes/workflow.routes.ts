import { Router } from 'express';
import { workflowController } from '../controllers/workflow.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  myLeaveSchema,
  leaveSchema,
  leaveUpdateSchema,
  employeeSchema,
  taskAssignmentSchema,
  ticketAssignmentSchema,
  ticketAssignmentStatusSchema,
  ticketSchema,
  ticketUpdateSchema,
} from '../validators/workflow.validator.js';

export const workflowRouter = Router();

workflowRouter.use(authenticate);

workflowRouter.get('/users', workflowController.listUsers);
workflowRouter.get('/users/active-options', workflowController.activeUserOptions);
workflowRouter.get(
  '/users/sales-owner-options',
  workflowController.salesOwnerOptions,
);

workflowRouter.get('/task-assignments', workflowController.listTaskAssignments);
workflowRouter.get(
  '/task-assignments/assignee-options',
  workflowController.taskAssignmentAssigneeOptions,
);
workflowRouter.post(
  '/task-assignments',
  validateRequest(taskAssignmentSchema),
  workflowController.createTaskAssignment,
);

workflowRouter.get('/leave', workflowController.listLeave);
workflowRouter.get('/leave/statistics', workflowController.leaveStats);
workflowRouter.post(
  '/leave',
  validateRequest(leaveSchema),
  workflowController.createLeave,
);
workflowRouter.put(
  '/leave/:id',
  validateRequest(leaveUpdateSchema),
  workflowController.updateLeave,
);
workflowRouter.delete('/leave/:id', workflowController.deleteLeave);

workflowRouter.get('/employees', workflowController.listEmployees);
workflowRouter.post(
  '/employees',
  validateRequest(employeeSchema),
  workflowController.createEmployee,
);

workflowRouter.get('/tickets', workflowController.listTickets);
workflowRouter.get('/tickets/statistics', workflowController.ticketStats);
workflowRouter.get(
  '/tickets/employee-options',
  workflowController.ticketEmployeeOptions,
);
workflowRouter.get(
  '/tickets/project-options',
  workflowController.ticketProjectOptions,
);
workflowRouter.post(
  '/tickets',
  validateRequest(ticketSchema),
  workflowController.createTicket,
);
workflowRouter.delete('/tickets/:id', workflowController.deleteTicket);
workflowRouter.put(
  '/tickets/:id',
  validateRequest(ticketUpdateSchema),
  workflowController.updateTicket,
);

workflowRouter.get('/ticket-assignments', workflowController.listTicketAssignments);
workflowRouter.get(
  '/ticket-assignments/statistics',
  workflowController.ticketAssignmentStats,
);
workflowRouter.get(
  '/ticket-assignments/employee-options',
  workflowController.ticketAssignmentEmployeeOptions,
);
workflowRouter.post(
  '/ticket-assignments',
  validateRequest(ticketAssignmentSchema),
  workflowController.createTicketAssignment,
);
workflowRouter.delete(
  '/ticket-assignments/:id',
  workflowController.deleteTicketAssignment,
);
workflowRouter.put(
  '/ticket-assignments/:id',
  validateRequest(ticketAssignmentStatusSchema),
  workflowController.updateTicketAssignment,
);

workflowRouter.get('/my-leave', workflowController.listMyLeave);
workflowRouter.get('/my-leave/statistics', workflowController.myLeaveStats);
workflowRouter.post(
  '/my-leave',
  validateRequest(myLeaveSchema),
  workflowController.createMyLeave,
);
workflowRouter.put(
  '/my-leave/:id',
  validateRequest(myLeaveSchema),
  workflowController.updateMyLeave,
);
workflowRouter.delete('/my-leave/:id', workflowController.deleteMyLeave);
workflowRouter.post('/my-leave/:id/approve', workflowController.approveMyLeave);
workflowRouter.post('/my-leave/:id/revert', workflowController.revertMyLeave);
