/** Half-hour clock options for timesheet login/logout (24h value + AM/PM label). */

export interface TimeSlotOption {
  /** `HH:mm` 24-hour value sent to the API */
  value: string;
  /** Display label e.g. `9:30 AM` */
  label: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatAmPm(hhMm: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhMm.trim());
  if (!match) {
    return hhMm;
  }
  let hour = Number(match[1]);
  const minute = match[2];
  const suffix = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  if (hour === 0) {
    hour = 12;
  }
  return `${hour}:${minute} ${suffix}`;
}

/** All slots from 12:00 AM through 11:30 PM. */
export function allHalfHourSlots(): TimeSlotOption[] {
  const slots: TimeSlotOption[] = [];
  for (let hour = 0; hour < 24; hour += 1) {
    for (const minute of [0, 30]) {
      const value = `${pad2(hour)}:${pad2(minute)}`;
      slots.push({ value, label: formatAmPm(value) });
    }
  }
  return slots;
}

/** Slots strictly after `hhMm` (half-hour steps). */
export function halfHourSlotsAfter(hhMm: string): TimeSlotOption[] {
  return allHalfHourSlots().filter((slot) => slot.value > hhMm);
}

/** Round local now to the nearest half-hour slot (`HH:mm`). */
export function nearestHalfHourNow(reference = new Date()): string {
  let hours = reference.getHours();
  let minutes = reference.getMinutes();
  if (minutes < 15) {
    minutes = 0;
  } else if (minutes < 45) {
    minutes = 30;
  } else {
    minutes = 0;
    hours = (hours + 1) % 24;
  }
  return `${pad2(hours)}:${pad2(minutes)}`;
}

/**
 * Default logout suggestion: present half-hour if after login, otherwise login + 30 minutes.
 */
export function defaultLogoutAfterLogin(loginHhMm: string, reference = new Date()): string {
  const now = nearestHalfHourNow(reference);
  if (now > loginHhMm) {
    return now;
  }
  const after = halfHourSlotsAfter(loginHhMm);
  return after[0]?.value ?? '';
}
