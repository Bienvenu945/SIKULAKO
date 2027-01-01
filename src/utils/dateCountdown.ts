import type {CountdownResult, EventRecord} from '../types/siku';

export const COMMON_TIMEZONES = [
  'Africa/Lubumbashi',
  'Africa/Kinshasa',
  'Africa/Johannesburg',
  'Africa/Nairobi',
  'Africa/Lagos',
  'Europe/Paris',
  'Europe/Brussels',
  'Europe/London',
  'America/New_York',
  'America/Toronto',
  'America/Los_Angeles',
  'Asia/Dubai',
  'UTC',
];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(month: number, year?: number): number {
  if (month === 2) {
    // Allow 29 when birthYear is unspecified so Feb 29 birthdays can be saved
    if (!year) return 29;
    return isLeapYear(year) ? 29 : 28;
  }
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

export function isValidCalendarDate(day: number, month: number, year?: number | null): boolean {
  if (month < 1 || month > 12) return false;
  const maxDay = getDaysInMonth(month, year ?? undefined);
  return day >= 1 && day <= maxDay;
}

// Compute current date & time components inside the target IANA timezone
function getZonedParts(date: Date, timeZone: string) {
  let safeTz = timeZone;
  try {
    Intl.DateTimeFormat(undefined, {timeZone: safeTz});
  } catch {
    safeTz = 'UTC';
  }
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }
  // Some browsers output hour 24 for midnight
  const hour = map.hour === 24 ? 0 : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
    second: map.second,
    timeZone: safeTz,
  };
}

// Convert a local wall-clock midnight (year, month, day) in a timezone to exact UTC timestamp
function zonedMidnightToUtcMs(year: number, month: number, day: number, timeZone: string): number {
  const approxUtc = Date.UTC(year, month - 1, day, 0, 0, 0);
  const parts = getZonedParts(new Date(approxUtc), timeZone);
  const representedAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  const offsetMs = representedAsUtc - approxUtc;
  let candidate = approxUtc - offsetMs;
  // Second pass handles DST boundaries cleanly
  const check = getZonedParts(new Date(candidate), timeZone);
  const checkAsUtc = Date.UTC(
    check.year,
    check.month - 1,
    check.day,
    check.hour,
    check.minute,
    check.second,
  );
  const offset2 = checkAsUtc - candidate;
  candidate = approxUtc - offset2;
  return candidate;
}

export function resolveEventDayForYear(month: number, day: number, year: number): {
  resolvedDay: number;
  adjusted: boolean;
} {
  if (month === 2 && day === 29 && !isLeapYear(year)) {
    return {resolvedDay: 28, adjusted: true};
  }
  return {resolvedDay: day, adjusted: false};
}

export function calculateCountdown(
  event: Pick<EventRecord, 'eventMonth' | 'eventDay' | 'birthYear' | 'timezone'>,
  now: Date = new Date(),
  forceNextYear = false,
): CountdownResult {
  const tzParts = getZonedParts(now, event.timezone);
  const currentYear = tzParts.year;

  const currentYearResolved = resolveEventDayForYear(
    event.eventMonth,
    event.eventDay,
    currentYear,
  );

  const isBirthdayToday =
    !forceNextYear &&
    tzParts.month === event.eventMonth &&
    tzParts.day === currentYearResolved.resolvedDay;

  if (isBirthdayToday) {
    const turningAge = event.birthYear ? currentYear - event.birthYear : null;
    return {
      isBirthdayToday: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      targetDateISO: `${currentYear}-${String(event.eventMonth).padStart(2, '0')}-${String(
        currentYearResolved.resolvedDay,
      ).padStart(2, '0')}`,
      targetYear: currentYear,
      turningAge: turningAge && turningAge > 0 ? turningAge : null,
      totalMsRemaining: 0,
      isLeapDayAdjusted: currentYearResolved.adjusted,
    };
  }

  let targetYear = currentYear;
  let targetDayInfo = currentYearResolved;
  let targetUtcMs = zonedMidnightToUtcMs(
    targetYear,
    event.eventMonth,
    targetDayInfo.resolvedDay,
    tzParts.timeZone,
  );

  if (forceNextYear || targetUtcMs <= now.getTime()) {
    targetYear = currentYear + 1;
    targetDayInfo = resolveEventDayForYear(event.eventMonth, event.eventDay, targetYear);
    targetUtcMs = zonedMidnightToUtcMs(
      targetYear,
      event.eventMonth,
      targetDayInfo.resolvedDay,
      tzParts.timeZone,
    );
  }

  const totalMsRemaining = Math.max(0, targetUtcMs - now.getTime());
  const totalSeconds = Math.floor(totalMsRemaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const turningAge = event.birthYear ? targetYear - event.birthYear : null;

  return {
    isBirthdayToday: false,
    days,
    hours,
    minutes,
    seconds,
    targetDateISO: `${targetYear}-${String(event.eventMonth).padStart(2, '0')}-${String(
      targetDayInfo.resolvedDay,
    ).padStart(2, '0')}`,
    targetYear,
    turningAge: turningAge && turningAge > 0 ? turningAge : null,
    totalMsRemaining,
    isLeapDayAdjusted: targetDayInfo.adjusted,
  };
}

export function slugifyName(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'siku-lako'
  );
}

export function generateSecureToken(length = 18): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function buildShareUrl(slug: string, token: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://siku-lako.app';
  const params = new URLSearchParams({e: slug, t: token});
  return `${origin}/?${params.toString()}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}
