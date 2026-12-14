import type { FieldDef } from '../data/moduleRegistry';
import { MODULES } from '../data/moduleRegistry';

/** CRM modules that custom fields can attach to (display titles). */
const CUSTOM_FIELD_MODULE_IDS = [
  'leads',
  'customers',
  'opportunities',
  'followUps',
  'quotations',
  'projects',
  'tasks',
  'tickets',
  'employees',
] as const;

export const CUSTOM_FIELD_MODULE_OPTIONS = CUSTOM_FIELD_MODULE_IDS.map(
  (moduleId) => MODULES[moduleId].title,
);

export const CUSTOM_FIELD_TYPE_OPTIONS = ['Text', 'Number', 'Date', 'Select', 'Boolean'];

export const CUSTOM_FIELD_REQUIRED_OPTIONS = ['Yes', 'No'];

function withCurrentValue(options: string[], currentValue?: string): string[] {
  const next = [...options];
  const current = currentValue?.trim();
  if (current && !next.includes(current)) {
    next.unshift(current);
  }
  return next;
}

export function applyCustomFieldDropdowns(
  fields: FieldDef[],
  form: Record<string, string>,
): FieldDef[] {
  return fields.map((field) => {
    if (field.name === 'module') {
      return {
        ...field,
        type: 'select',
        options: withCurrentValue(CUSTOM_FIELD_MODULE_OPTIONS, form.module),
      };
    }
    if (field.name === 'type') {
      return {
        ...field,
        type: 'select',
        options: withCurrentValue(CUSTOM_FIELD_TYPE_OPTIONS, form.type),
      };
    }
    if (field.name === 'required') {
      return {
        ...field,
        type: 'select',
        options: withCurrentValue(CUSTOM_FIELD_REQUIRED_OPTIONS, form.required),
      };
    }
    return field;
  });
}

export function customFieldSelectPlaceholder(fieldName: string, label: string): string {
  if (fieldName === 'module') return 'Select module';
  if (fieldName === 'type') return 'Select field type';
  if (fieldName === 'required') return 'Select required';
  return `Select ${label.toLowerCase()}`;
}
