import { Router } from 'express';
import { documentController } from '../controllers/document.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  contractSchema,
  contractUpdateSchema,
  offerSchema,
  offerUpdateSchema,
} from '../validators/document.validator.js';

export const documentRouter = Router();

documentRouter.use(authenticate);

documentRouter.get('/contracts', documentController.listContracts);
documentRouter.get('/contracts/statistics', documentController.contractStats);
documentRouter.post(
  '/contracts',
  validateRequest(contractSchema),
  documentController.createContract,
);
documentRouter.put(
  '/contracts/:id',
  validateRequest(contractUpdateSchema),
  documentController.updateContract,
);
documentRouter.delete('/contracts/:id', documentController.deleteContract);

documentRouter.get('/offers', documentController.listOffers);
documentRouter.get('/offers/statistics', documentController.offerStats);
documentRouter.post('/offers', validateRequest(offerSchema), documentController.createOffer);
documentRouter.put(
  '/offers/:id',
  validateRequest(offerUpdateSchema),
  documentController.updateOffer,
);
documentRouter.delete('/offers/:id', documentController.deleteOffer);
