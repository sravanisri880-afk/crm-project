import { describe, expect, it } from 'vitest';
import type { FieldDef } from '../data/moduleRegistry';
import { applyManualEntryForCreate } from './referenceDropdowns';

const customerField: FieldDef = {
  name: 'customer',
  label: 'Customer',
  type: 'select',
  options: ['Customer One'],
};

describe('applyManualEntryForCreate', () => {
  it('uses a manual customer field when creating a project', () => {
    const [field] = applyManualEntryForCreate([customerField], 'projects', 'create');

    expect(field?.type).toBe('text');
    expect(field?.options).toBeUndefined();
  });

  it('preserves the customer dropdown when editing a project', () => {
    const [field] = applyManualEntryForCreate([customerField], 'projects', 'edit');

    expect(field?.type).toBe('select');
    expect(field?.options).toEqual(['Customer One']);
  });

  it('uses a manual leave-type field for Request Leave', () => {
    const [field] = applyManualEntryForCreate(
      [{ name: 'type', label: 'Type of leave', type: 'select', options: ['Sick'] }],
      'myLeave',
      'create',
    );

    expect(field?.type).toBe('text');
    expect(field?.options).toBeUndefined();
  });
});
