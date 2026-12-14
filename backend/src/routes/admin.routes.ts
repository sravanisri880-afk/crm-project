import { Router } from 'express';
import { adminController } from '../controllers/admin.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  customFieldSchema,
  customFieldUpdateSchema,
  integrationUpdateSchema,
  rolePermissionSchema,
  settingsSchema,
  userSchema,
  userUpdateSchema,
  workflowSchema,
  workflowUpdateSchema,
} from '../validators/admin.validator.js';

export const adminRouter = Router();

adminRouter.use(authenticate);

adminRouter.get('/users', adminController.listUsers);
adminRouter.post('/users', validateRequest(userSchema), adminController.createUser);
adminRouter.put('/users/:id', validateRequest(userUpdateSchema), adminController.updateUser);
adminRouter.delete('/users/:id', adminController.deleteUser);

adminRouter.get('/custom-fields', adminController.listCustomFields);
adminRouter.post(
  '/custom-fields',
  validateRequest(customFieldSchema),
  adminController.createCustomField,
);
adminRouter.put(
  '/custom-fields/:id',
  validateRequest(customFieldUpdateSchema),
  adminController.updateCustomField,
);
adminRouter.delete('/custom-fields/:id', adminController.deleteCustomField);

adminRouter.get('/audit', adminController.listAudit);
adminRouter.get('/audit/statistics', adminController.listAudit);
adminRouter.get('/audit/:id', adminController.getAudit);

adminRouter.get('/admin/roles', adminController.listRoles);
adminRouter.put(
  '/admin/roles/:role/permissions',
  validateRequest(rolePermissionSchema),
  adminController.updateRolePermission,
);

adminRouter.get('/admin/workflows', adminController.listWorkflows);
adminRouter.post(
  '/admin/workflows',
  validateRequest(workflowSchema),
  adminController.createWorkflow,
);
adminRouter.put(
  '/admin/workflows/:id',
  validateRequest(workflowUpdateSchema),
  adminController.updateWorkflow,
);
adminRouter.delete('/admin/workflows/:id', adminController.deleteWorkflow);

adminRouter.get('/admin/integrations', adminController.listIntegrations);
adminRouter.put(
  '/admin/integrations/:id',
  validateRequest(integrationUpdateSchema),
  adminController.updateIntegration,
);

adminRouter.get('/admin/settings', adminController.getSettings);
adminRouter.put(
  '/admin/settings',
  validateRequest(settingsSchema),
  adminController.updateSettings,
);
