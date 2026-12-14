export interface RolePermission {
  module: string;
  canRead: boolean;
  canWrite: boolean;
}

export interface RoleDefinition {
  role: string;
  modules: RolePermission[];
}

export interface RoleListResult {
  roles: RoleDefinition[];
}

export interface WorkflowItem {
  id: string;
  workflowCode: string;
  name: string;
  description: string;
  steps: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowListResult {
  workflows: WorkflowItem[];
}

export interface IntegrationItem {
  id: string;
  integrationCode: string;
  name: string;
  description: string;
  url: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface IntegrationListResult {
  integrations: IntegrationItem[];
}

export interface SystemSettings {
  companyName: string;
  timezone: string;
  twoFactorEnabled: boolean;
}
