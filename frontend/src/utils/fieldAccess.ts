import type { FieldDef } from '../data/moduleRegistry';
import { canAccessField, permissionForField } from './permissions';

/** Reference fields that stay visible even when the user lacks the related module permission. */
const ALWAYS_VISIBLE_FIELDS: Partial<Record<string, string[]>> = {
  tickets: ['project', 'assignedTo'],
  ticketAssignments: ['employee', 'ticket'],
  sla: ['name', 'project'],
  leads: ['customer', 'owner'],
  customers: ['owner'],
  opportunities: ['owner'],
  followUps: ['owner'],
  quotations: ['owner'],
  myTimesheets: ['project'],
};

export function filterFieldsByAccess(
  fields: FieldDef[],
  permissions: string[] | undefined,
  role?: string,
  moduleId?: string,
): FieldDef[] {
  const alwaysVisible = moduleId ? (ALWAYS_VISIBLE_FIELDS[moduleId] ?? []) : [];
  return fields.filter(
    (field) =>
      alwaysVisible.includes(field.name) || canAccessField(field.name, permissions, role),
  );
}

export function isFormFieldRequired(
  fieldName: string,
  mode: 'create' | 'edit',
  permissions: string[] | undefined,
  role?: string,
  moduleId?: string,
): boolean {
  if (fieldName === 'status' || fieldName === 'stage') {
    return true;
  }

  if (fieldName === 'customer') {
    if (moduleId === 'leads') {
      return false;
    }
    return canAccessField(fieldName, permissions, role);
  }

  if (moduleId === 'tickets' && mode === 'create') {
    if (
      fieldName === 'project' ||
      fieldName === 'description' ||
      fieldName === 'subject' ||
      fieldName === 'priority'
    ) {
      return true;
    }
  }
  if (moduleId === 'ticketAssignments' && mode === 'create') {
    if (fieldName === 'ticket' || fieldName === 'employee' || fieldName === 'description') {
      return true;
    }
  }
  if (moduleId === 'sla' && mode === 'create') {
    if (
      fieldName === 'name' ||
      fieldName === 'project' ||
      fieldName === 'priority' ||
      fieldName === 'firstResponse' ||
      fieldName === 'resolution'
    ) {
      return true;
    }
  }

  if (moduleId === 'myTimesheets' && (fieldName === 'login' || fieldName === 'project')) {
    return true;
  }
  if (moduleId === 'myTimesheets' && fieldName === 'logout') {
    return true;
  }
  if (moduleId === 'myTimesheets' && fieldName === 'date') {
    return true;
  }

  if (permissionForField(fieldName) && !canAccessField(fieldName, permissions, role)) {
    return false;
  }

  if (mode === 'create') {
    return true;
  }

  return false;
}
