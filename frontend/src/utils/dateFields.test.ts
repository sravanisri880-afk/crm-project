import { describe, expect, it } from 'vitest';
import { isDateField, parseIsoDate, toIsoDate } from './dateFields';

describe('dateFields', () => {
  it('detects date fields by name, label, and type', () => {
    expect(isDateField('close', 'Close date')).toBe(true);
    expect(isDateField('until', 'Until')).toBe(true);
    expect(isDateField('related', 'Related to')).toBe(false);
    expect(isDateField('name', 'Name', 'date')).toBe(true);
  });

  it('parses and formats ISO dates', () => {
    expect(parseIsoDate('2026-08-31')?.getDate()).toBe(31);
    expect(parseIsoDate('2026-02-31')).toBeNull();
    expect(toIsoDate(2026, 7, 31)).toBe('2026-08-31');
  });
});
