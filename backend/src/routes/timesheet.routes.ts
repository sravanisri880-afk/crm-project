import { Router } from 'express';
import { timesheetController } from '../controllers/timesheet.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { timesheetSchema } from '../validators/timesheet.validator.js';

export const timesheetRouter = Router();

timesheetRouter.use(authenticate);
timesheetRouter.get('/', timesheetController.list);
timesheetRouter.get('/approvals', timesheetController.listApprovals);
timesheetRouter.post('/approvals/approve-week', timesheetController.approveWeek);
timesheetRouter.post('/approvals/revert-week', timesheetController.revertWeek);
timesheetRouter.post('/', validateRequest(timesheetSchema), timesheetController.create);
timesheetRouter.put('/:id', validateRequest(timesheetSchema), timesheetController.update);
timesheetRouter.post('/:id/submit', timesheetController.submit);
timesheetRouter.post('/:id/approve', timesheetController.approve);
timesheetRouter.post('/:id/revert', timesheetController.revert);
timesheetRouter.delete('/:id', timesheetController.delete);
timesheetRouter.get('/project-options', timesheetController.projectOptions);
