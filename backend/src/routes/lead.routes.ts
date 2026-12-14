import { Router } from 'express';
import { leadController } from '../controllers/lead.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  leadCreateSchema,
  leadUpdateSchema,
} from '../validators/lead.validator.js';

export const leadRouter = Router();

leadRouter.use(authenticate);
leadRouter.get('/', leadController.list);
leadRouter.get('/customer-options', leadController.customerOptions);
leadRouter.post('/', validateRequest(leadCreateSchema), leadController.create);
leadRouter.put('/:id', validateRequest(leadUpdateSchema), leadController.update);
leadRouter.delete('/:id', leadController.delete);
