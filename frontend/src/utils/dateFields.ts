const DATE_FIELD_NAMES = new Set([
  'date',
  'due',
  'dueDate',
  'close',
  'closeDate',
  'start',
  'startDate',
  'end',
  'endDate',
  'from',
  'to',
  'until',
  'valid',
  'expires',
  'renews',
  'joinedOn',
  'joined',
]);

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isDateField(name: string, label = '', type?: string): boolean {
  if (type === 'date') {
    return true;
  }
  if (DATE_FIELD_NAMES.has(name)) {
    return true;
  }
  const lower = label.trim().toLowerCase();
  return /\bdate\b/.test(lower) || lower === 'expires' || lower === 'renews' || lower === 'until';
}

export function parseIsoDate(value: string): Date | null {
  const match = ISO_DATE.exec(value.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
    return null;
  }
  return parsed;
}

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  const month = String(monthIndex + 1).padStart(2, '0');
  const date = String(day).padStart(2, '0');
  return `${year}-${month}-${date}`;
}

export function todayIsoDate(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}
