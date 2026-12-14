import { AppRole } from '../constants/roles';
import { FIELD_REFERENCE_MAP, type ReferenceKey } from './referenceDropdowns';

const REFERENCE_READ_PERMISSION: Record<ReferenceKey, string> = {
  customers: 'customers:READ',
  projects: 'projects:READ',
  employees: 'employees:READ',
  users: 'users:READ',
  tasks: 'tasks:READ',
  tickets: 'tickets:READ',
  assets: 'assets:READ',
  vendors: 'vendors:READ',
  departments: 'departments:READ',
};

export function permissionForField(fieldName: string): string | null {
  const referenceKey = FIELD_REFERENCE_MAP[fieldName];
  if (!referenceKey) {
    return null;
  }
  return REFERENCE_READ_PERMISSION[referenceKey];
}

export function hasPermission(
  permissions: string[] | undefined,
  module: string,
  action: string,
  role?: string,
): boolean {
  if (role === AppRole.SUPER_ADMIN) {
    return true;
  }
  return permissions?.includes(`${module}:${action}`) ?? false;
}

export function canAccessField(
  fieldName: string,
  permissions: string[] | undefined,
  role?: string,
): boolean {
  if (role === AppRole.SUPER_ADMIN) {
    return true;
  }

  const required = permissionForField(fieldName);
  if (!required) {
    return true;
  }

  if (permissions && permissions.length > 0) {
    return permissions.includes(required);
  }

  // Demo session / stale sessions without permission keys — hide reference fields for employees.
  return role !== AppRole.EMPLOYEE;
}

export function filterAccessibleReferenceKeys(
  keys: ReferenceKey[],
  permissions: string[] | undefined,
  role?: string,
): ReferenceKey[] {
  return keys.filter((key) => {
    const permission = REFERENCE_READ_PERMISSION[key];
    if (role === AppRole.SUPER_ADMIN) {
      return true;
    }
    if (permissions && permissions.length > 0) {
      return permissions.includes(permission);
    }
    return role !== AppRole.EMPLOYEE;
  });
}
