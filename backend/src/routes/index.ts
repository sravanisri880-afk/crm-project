import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { timesheetRouter } from './timesheet.routes.js';
import { workflowRouter } from './workflow.routes.js';
import { leadRouter } from './lead.routes.js';
import { projectManagementRouter } from './projectManagement.routes.js';
import { salesCrmRouter } from './salesCrm.routes.js';
import { hrRouter } from './hr.routes.js';
import { financeRouter } from './finance.routes.js';
import { assetRouter } from './asset.routes.js';
import { documentRouter } from './document.routes.js';
import { reportRouter } from './report.routes.js';
import { adminRouter } from './admin.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/my-timesheets', timesheetRouter);
apiRouter.use('/leads', leadRouter);
apiRouter.use('/', projectManagementRouter);
apiRouter.use('/', salesCrmRouter);
apiRouter.use('/', hrRouter);
apiRouter.use('/', financeRouter);
apiRouter.use('/', assetRouter);
apiRouter.use('/', documentRouter);
apiRouter.use('/', reportRouter);
apiRouter.use('/', adminRouter);
apiRouter.use('/', workflowRouter);
