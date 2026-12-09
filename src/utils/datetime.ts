/** Shared date/time formatting and parsing helpers for the pickers. */

export const MONTHS = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];

/** "20 DEC 2026" — the format used across the app and the demo data. */
export function formatDate(value: Date): string {
  const day = String(value.getDate()).padStart(2, '0');
  return `${day} ${MONTHS[value.getMonth()]} ${value.getFullYear()}`;
}

/** "9:00 AM" */
export function formatTime(value: Date): string {
  const hours = value.getHours();
  const minutes = value.getMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

/** "2026-12-20" for <input type="date"> */
export function toISODate(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${value.getFullYear()}-${month}-${day}`;
}

/** "09:00" for <input type="time"> */
export function toISOTime(value: Date): string {
  return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
}

export function parseDateInput(text: string): Date | null {
  const [year, month, day] = text.split('-').map(Number);
  if (!year || !month || !day) {
    return null;
  }
  return new Date(year, month - 1, day);
}

export function parseTimeInput(text: string): Date | null {
  const [hours, minutes] = text.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }
  const value = new Date();
  value.setHours(hours, minutes, 0, 0);
  return value;
}

/** A date `days` ahead of today with the given clock time. */
export function daysFromNow(days: number, hour: number, minute: number): Date {
  const value = new Date();
  value.setDate(value.getDate() + days);
  value.setHours(hour, minute, 0, 0);
  return value;
}
