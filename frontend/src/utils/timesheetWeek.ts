/** Calendar helpers for the weekly My Timesheets UI (local dates as YYYY-MM-DD). */

const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type WeekDayName = (typeof DAY_NAMES)[number];

export const MONTH_OPTIONS = [
  { value: 0, label: 'January' },
  { value: 1, label: 'February' },
  { value: 2, label: 'March' },
  { value: 3, label: 'April' },
  { value: 4, label: 'May' },
  { value: 5, label: 'June' },
  { value: 6, label: 'July' },
  { value: 7, label: 'August' },
  { value: 8, label: 'September' },
  { value: 9, label: 'October' },
  { value: 10, label: 'November' },
  { value: 11, label: 'December' },
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toIsoDateLocal(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseIsoDateLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Monday-start week containing `date`. */
export function startOfWeekMonday(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const offset = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + offset);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

export interface WeekDayRow {
  dayName: WeekDayName;
  /** 0=Mon .. 6=Sun */
  dayIndex: number;
  date: Date;
  isoDate: string;
  isSunday: boolean;
  /** Sunday is the org week-off for timesheets. Saturday is a working day. */
  isNonWorking: boolean;
}

export function weekDaysFromMonday(monday: Date): WeekDayRow[] {
  return DAY_NAMES.map((dayName, dayIndex) => {
    const date = addDays(monday, dayIndex);
    const isSunday = dayIndex === 6;
    return {
      dayName,
      dayIndex,
      date,
      isoDate: toIsoDateLocal(date),
      isSunday,
      isNonWorking: isSunday,
    };
  });
}

/**
 * Weeks of a calendar month as Monday-start weeks that intersect the month.
 * Week 1 = first Monday-week that includes any day of the month.
 */
export function weeksInMonth(year: number, monthIndex: number): Date[] {
  const first = new Date(year, monthIndex, 1);
  const last = new Date(year, monthIndex + 1, 0);
  const weeks: Date[] = [];
  let cursor = startOfWeekMonday(first);
  const end = startOfWeekMonday(last);

  while (cursor.getTime() <= end.getTime()) {
    weeks.push(new Date(cursor));
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

export function weekIndexInMonth(year: number, monthIndex: number, monday: Date): number {
  const weeks = weeksInMonth(year, monthIndex);
  const key = toIsoDateLocal(monday);
  const idx = weeks.findIndex((w) => toIsoDateLocal(w) === key);
  return idx >= 0 ? idx : 0;
}

/** Hours between HH:mm strings (same calendar day). */
export function hoursBetween(loginHhMm: string, logoutHhMm: string): number | null {
  if (!loginHhMm || !logoutHhMm || logoutHhMm <= loginHhMm) {
    return null;
  }
  const [lh, lm] = loginHhMm.split(':').map(Number);
  const [oh, om] = logoutHhMm.split(':').map(Number);
  const mins = oh * 60 + om - (lh * 60 + lm);
  return Math.round((mins / 60) * 100) / 100;
}

export function yearOptions(centerYear = new Date().getFullYear()): number[] {
  const years: number[] = [];
  for (let y = centerYear - 5; y <= centerYear + 1; y += 1) {
    years.push(y);
  }
  return years;
}

/** Today and unfilled past dates can be edited. Future days stay locked. */
export function isTimesheetDateWritable(isoDate: string, todayIso?: string): boolean {
  return isoDate <= (todayIso ?? toIsoDateLocal(new Date()));
}

export { DAY_NAMES };
