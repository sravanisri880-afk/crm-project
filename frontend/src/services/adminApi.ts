import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type {
  IntegrationListResult,
  RoleListResult,
  SystemSettings,
  WorkflowListResult,
} from '../types/admin';

export async function listRolesRequest(): Promise<RoleListResult> {
  const response = await api.get<ApiSuccess<RoleListResult>>('/admin/roles');
  return response.data.data;
}

export async function listWorkflowsRequest(): Promise<WorkflowListResult> {
  const response = await api.get<ApiSuccess<WorkflowListResult>>('/admin/workflows');
  return response.data.data;
}

export async function listIntegrationsRequest(): Promise<IntegrationListResult> {
  const response = await api.get<ApiSuccess<IntegrationListResult>>(
    '/admin/integrations',
  );
  return response.data.data;
}

export async function getSystemSettingsRequest(): Promise<SystemSettings> {
  const response = await api.get<ApiSuccess<SystemSettings>>('/admin/settings');
  return response.data.data;
}

export async function updateSystemSettingsRequest(
  payload: Partial<SystemSettings>,
): Promise<SystemSettings> {
  const response = await api.put<ApiSuccess<SystemSettings>>(
    '/admin/settings',
    payload,
  );
  return response.data.data;
}
