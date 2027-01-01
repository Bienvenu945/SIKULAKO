import type {EventRecord, Language} from '../types/siku';

function isValidCalendarDay(month: number, day: number): boolean {
  if (!Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1) return false;
  const maxDays = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= maxDays[month - 1];
}

/**
 * Escapes text per RFC 5545 Section 3.3.11 (backslash, semicolon, comma, newlines).
 */
export function escapeIcsText(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function addDaysToYmd(year: number, month: number, day: number, days: number): string {
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  return `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}`;
}

export interface IcsEventInput {
  id: string;
  fullName: string;
  eventTitle: string;
  eventMonth: number;
  eventDay: number;
  targetYear: number;
  personalMessage?: string;
  language?: Language;
}

/**
 * Builds a valid RFC 5545 .ics calendar file containing ONLY approved public fields.
 * Uses annual all-day recurrence (DTSTART;VALUE=DATE + RRULE:FREQ=YEARLY) so it works
 * accurately across timezones. Feb 29 birthdays use Feb 28 in non-leap years.
 */
export function generateBirthdayIcs(input: IcsEventInput, now = new Date()): string {
  const safeMonth = Math.max(1, Math.min(12, Math.trunc(input.eventMonth)));
  let safeDay = Math.max(1, Math.min(31, Math.trunc(input.eventDay)));
  let safeYear = Math.max(1970, Math.min(2200, Math.trunc(input.targetYear)));

  const isLeapYear = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const isFeb29 = safeMonth === 2 && safeDay === 29;
  if (isFeb29 && !isLeapYear(safeYear)) {
    safeDay = 28;
  }
  if (!isValidCalendarDay(safeMonth, safeDay)) {
    safeDay = 1;
  }

  const startYmd = `${safeYear}${pad2(safeMonth)}${pad2(safeDay)}`;
  const endYmd = addDaysToYmd(safeYear, safeMonth, safeDay, 1);
  const dtStamp = formatUtcStamp(now);
  const uidSafe = input.id.replace(/[^A-Za-z0-9\-_.]/g, '').slice(0, 64) || 'siku-event';

  const summary = `${input.eventTitle} — ${input.fullName}`.trim();
  const descriptionParts: string[] = [];
  if (input.personalMessage && input.personalMessage.trim()) {
    descriptionParts.push(input.personalMessage.trim().slice(0, 400));
  }
  descriptionParts.push(
    input.language === 'en'
      ? 'Added via SIKU LAKO'
      : input.language === 'sw'
        ? 'Imeongezwa kupitia SIKU LAKO'
        : 'Ajouté via SIKU LAKO',
  );

  // Annual recurrence rule; for Feb 29 keep yearly recurrence anchored cleanly on Feb 28/29
  const rrule = isFeb29 ? 'RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1' : 'RRULE:FREQ=YEARLY';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SIKU LAKO//Birthday Calendar//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uidSafe}@sikulako.app`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${startYmd}`,
    `DTEND;VALUE=DATE:${endYmd}`,
    rrule,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descriptionParts.join('\n\n'))}`,
    'TRANSP:TRANSPARENT',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];

  return lines.join('\r\n');
}

export function downloadBirthdayIcs(
  event: Pick<
    EventRecord,
    'id' | 'slug' | 'fullName' | 'eventTitle' | 'eventMonth' | 'eventDay' | 'personalMessage'
  >,
  targetYear: number,
  language: Language,
): void {
  const ics = generateBirthdayIcs({
    id: event.id,
    fullName: event.fullName,
    eventTitle: event.eventTitle,
    eventMonth: event.eventMonth,
    eventDay: event.eventDay,
    targetYear,
    personalMessage: event.personalMessage,
    language,
  });
  const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeSlug = (event.slug || 'siku-lako').replace(/[^a-z0-9\-]/gi, '-').toLowerCase();
  link.href = url;
  link.download = `${safeSlug}-${targetYear}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
