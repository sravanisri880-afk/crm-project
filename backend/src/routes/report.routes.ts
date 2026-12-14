import { Router } from 'express';
import { reportController } from '../controllers/report.controller.js';
import { authenticate } from '../middlewares/authenticate.js';

export const reportRouter = Router();

reportRouter.use(authenticate);
reportRouter.get('/dashboards/overview', reportController.overviewDashboard);
reportRouter.get('/reports/custom/preview', reportController.customReportPreview);
