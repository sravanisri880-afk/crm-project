import { Router } from 'express';
import { assetController } from '../controllers/asset.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  assetAssignmentSchema,
  assetAssignmentUpdateSchema,
  assetSchema,
  assetUpdateSchema,
  licenseSchema,
  licenseUpdateSchema,
  maintenanceSchema,
  maintenanceUpdateSchema,
  warrantySchema,
  warrantyUpdateSchema,
} from '../validators/asset.validator.js';

export const assetRouter = Router();

assetRouter.use(authenticate);

assetRouter.get('/assets', assetController.listAssets);
assetRouter.get('/assets/statistics', assetController.assetStats);
assetRouter.post('/assets', validateRequest(assetSchema), assetController.createAsset);
assetRouter.put('/assets/:id', validateRequest(assetUpdateSchema), assetController.updateAsset);
assetRouter.delete('/assets/:id', assetController.deleteAsset);

assetRouter.get('/asset-assignments', assetController.listAssetAssignments);
assetRouter.get('/asset-assignments/statistics', assetController.assetAssignmentStats);
assetRouter.post(
  '/asset-assignments',
  validateRequest(assetAssignmentSchema),
  assetController.createAssetAssignment,
);
assetRouter.put(
  '/asset-assignments/:id',
  validateRequest(assetAssignmentUpdateSchema),
  assetController.updateAssetAssignment,
);
assetRouter.delete('/asset-assignments/:id', assetController.deleteAssetAssignment);

assetRouter.get('/maintenance', assetController.listMaintenance);
assetRouter.get('/maintenance/statistics', assetController.maintenanceStats);
assetRouter.post(
  '/maintenance',
  validateRequest(maintenanceSchema),
  assetController.createMaintenance,
);
assetRouter.put(
  '/maintenance/:id',
  validateRequest(maintenanceUpdateSchema),
  assetController.updateMaintenance,
);
assetRouter.delete('/maintenance/:id', assetController.deleteMaintenance);

assetRouter.get('/warranty', assetController.listWarranty);
assetRouter.get('/warranty/statistics', assetController.warrantyStats);
assetRouter.post(
  '/warranty',
  validateRequest(warrantySchema),
  assetController.createWarranty,
);
assetRouter.put(
  '/warranty/:id',
  validateRequest(warrantyUpdateSchema),
  assetController.updateWarranty,
);
assetRouter.delete('/warranty/:id', assetController.deleteWarranty);

assetRouter.get('/licenses', assetController.listLicenses);
assetRouter.get('/licenses/statistics', assetController.licenseStats);
assetRouter.post('/licenses', validateRequest(licenseSchema), assetController.createLicense);
assetRouter.put(
  '/licenses/:id',
  validateRequest(licenseUpdateSchema),
  assetController.updateLicense,
);
assetRouter.delete('/licenses/:id', assetController.deleteLicense);
