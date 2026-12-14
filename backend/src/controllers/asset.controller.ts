import type { RequestHandler } from 'express';
import { assetService } from '../services/asset.service.js';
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
    response.json({
      success: true,
      data: await action(requireAuth(request), request),
    });
  }) as RequestHandler;
}

export const assetController = {
  listAssets: handler(async (auth) => assetService.listAssets(auth)),
  assetStats: handler(async (auth) => ({
    stats: (await assetService.listAssets(auth)).stats,
  })),
  createAsset: handler(async (auth, request) => ({
    asset: await assetService.createAsset(auth, request.body),
  })),
  updateAsset: handler(async (auth, request) => ({
    asset: await assetService.updateAsset(auth, String(request.params.id), request.body),
  })),
  deleteAsset: handler(async (auth, request) => {
    await assetService.deleteAsset(auth, String(request.params.id));
    return undefined;
  }),

  listAssetAssignments: handler(async (auth) => assetService.listAssetAssignments(auth)),
  assetAssignmentStats: handler(async (auth) => ({
    stats: (await assetService.listAssetAssignments(auth)).stats,
  })),
  createAssetAssignment: handler(async (auth, request) => ({
    assetAssignment: await assetService.createAssetAssignment(auth, request.body),
  })),
  updateAssetAssignment: handler(async (auth, request) => ({
    assetAssignment: await assetService.updateAssetAssignment(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteAssetAssignment: handler(async (auth, request) => {
    await assetService.deleteAssetAssignment(auth, String(request.params.id));
    return undefined;
  }),

  listMaintenance: handler(async (auth) => assetService.listMaintenance(auth)),
  maintenanceStats: handler(async (auth) => ({
    stats: (await assetService.listMaintenance(auth)).stats,
  })),
  createMaintenance: handler(async (auth, request) => ({
    maintenance: await assetService.createMaintenance(auth, request.body),
  })),
  updateMaintenance: handler(async (auth, request) => ({
    maintenance: await assetService.updateMaintenance(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteMaintenance: handler(async (auth, request) => {
    await assetService.deleteMaintenance(auth, String(request.params.id));
    return undefined;
  }),

  listWarranty: handler(async (auth) => assetService.listWarranty(auth)),
  warrantyStats: handler(async (auth) => ({
    stats: (await assetService.listWarranty(auth)).stats,
  })),
  createWarranty: handler(async (auth, request) => ({
    warranty: await assetService.createWarranty(auth, request.body),
  })),
  updateWarranty: handler(async (auth, request) => ({
    warranty: await assetService.updateWarranty(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteWarranty: handler(async (auth, request) => {
    await assetService.deleteWarranty(auth, String(request.params.id));
    return undefined;
  }),

  listLicenses: handler(async (auth) => assetService.listLicenses(auth)),
  licenseStats: handler(async (auth) => ({
    stats: (await assetService.listLicenses(auth)).stats,
  })),
  createLicense: handler(async (auth, request) => ({
    license: await assetService.createLicense(auth, request.body),
  })),
  updateLicense: handler(async (auth, request) => ({
    license: await assetService.updateLicense(
      auth,
      String(request.params.id),
      request.body,
    ),
  })),
  deleteLicense: handler(async (auth, request) => {
    await assetService.deleteLicense(auth, String(request.params.id));
    return undefined;
  }),
};
