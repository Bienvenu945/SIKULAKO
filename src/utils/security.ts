import type {
  AppSettings,
  BackupPayload,
  CustomThemeConfig,
  EventRecord,
  Language,
  MemoryCategory,
  MemoryItem,
  PresetThemeId,
  ThemeId,
  ThemePalette,
  WishItem,
} from '../types/siku';
import {DEFAULT_CUSTOM_THEME, PRESET_THEMES} from '../theme/themes';
import {isValidCalendarDate, slugifyName} from './dateCountdown';

export const MAX_BACKUP_FILE_BYTES = 25 * 1024 * 1024; // 25 MB max JSON backup
export const MAX_BACKUP_EVENTS = 100;
export const MAX_BACKUP_MEMORIES = 1000;
export const MAX_BACKUP_WISHES = 2000;

export const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
export const SAFE_TOKEN_RE = /^[A-Za-z0-9_-]{8,64}$/;
export const SAFE_ID_RE = /^[A-Za-z0-9_.:-]{1,120}$/;

const SAFE_LANGUAGES: ReadonlySet<string> = new Set(['fr', 'en', 'sw']);
const SAFE_CATEGORIES: ReadonlySet<string> = new Set([
  'celebration',
  'family',
  'friends',
  'milestone',
  'travel',
  'other',
]);
const SAFE_PRESET_IDS: ReadonlySet<string> = new Set<PresetThemeId>(
  PRESET_THEMES.map((p) => p.id as PresetThemeId),
);
const SAFE_RASTER_DATA_URL_RE =
  /^data:image\/(?:jpeg|jpg|png|webp|gif|avif|bmp);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_LOCAL_IMAGE_PATH_RE = /^\/(?!\/)[A-Za-z0-9/_-]+\.(?:png|jpe?g|webp|gif|avif|svg)$/i;
const FORBIDDEN_KEYS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype']);
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strips ASCII control characters and clamps text length safely.
 */
export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLen);
}

/**
 * Allows only safe raster data URLs, blob URLs, or same-origin relative asset paths.
 * Blocks javascript:, vbscript:, data:text/html, data:image/svg+xml, protocol-relative //, and remote URLs.
 */
export function sanitizeImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > 8 * 1024 * 1024) return undefined; // 8 MB ceiling per encoded image

  if (SAFE_RASTER_DATA_URL_RE.test(trimmed)) return trimmed;
  if (trimmed.startsWith('blob:')) return trimmed;
  if (SAFE_LOCAL_IMAGE_PATH_RE.test(trimmed) && !trimmed.includes('..')) {
    return trimmed;
  }
  return undefined;
}

/**
 * Strictly validates a 6-digit hex color string.
 */
export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && HEX_COLOR_RE.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

/**
 * Validates an IANA timezone string without throwing.
 */
export function sanitizeTimezone(raw: unknown): string {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 64) {
    return 'Africa/Lubumbashi';
  }
  try {
    Intl.DateTimeFormat(undefined, {timeZone: raw});
    return raw;
  } catch {
    return 'Africa/Lubumbashi';
  }
}

/**
 * Validates a safe external URL (strictly https: or mailto:).
 */
export function sanitizeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Recursively checks an untrusted parsed JSON value for prototype pollution keys.
 */
export function hasDangerousKeys(value: unknown, depth = 0): boolean {
  if (depth > 16) return true;
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasDangerousKeys(item, depth + 1));
  }
  const keys = Object.keys(value as Record<string, unknown>);
  for (const key of keys) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasDangerousKeys((value as Record<string, unknown>)[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

/**
 * Safe JSON parser that rejects oversized inputs and prototype pollution keys.
 */
export function safeJsonParse(raw: string, maxChars = MAX_BACKUP_FILE_BYTES): unknown {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > maxChars) {
    throw new Error('JSON_SIZE_INVALID');
  }
  const parsed = JSON.parse(raw);
  if (hasDangerousKeys(parsed)) {
    throw new Error('JSON_DANGEROUS_KEYS');
  }
  return parsed;
}

export function isValidThemeId(value: unknown): value is ThemeId {
  return value === 'custom' || (typeof value === 'string' && SAFE_PRESET_IDS.has(value));
}

export function sanitizeCustomTheme(raw: unknown): CustomThemeConfig | undefined {
  if (!raw || typeof raw !== 'object' || hasDangerousKeys(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (
    typeof r.bg !== 'string' ||
    !HEX_COLOR_RE.test(r.bg) ||
    typeof r.surface !== 'string' ||
    !HEX_COLOR_RE.test(r.surface) ||
    typeof r.text !== 'string' ||
    !HEX_COLOR_RE.test(r.text) ||
    typeof r.accent !== 'string' ||
    !HEX_COLOR_RE.test(r.accent)
  ) {
    return undefined;
  }
  return {
    mode: 'dark',
    bg: r.bg,
    surface: r.surface,
    text: r.text,
    accent: r.accent,
  };
}

/**
 * Validates a cached ThemePalette loaded from localStorage to block CSS injection.
 */
export function sanitizeCachedThemePalette(raw: unknown): ThemePalette | null {
  if (!raw || typeof raw !== 'object' || hasDangerousKeys(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (r.mode !== 'dark') return null;

  const requiredHexFields: Array<keyof ThemePalette> = [
    'bg',
    'bgAccent',
    'text',
    'textMuted',
    'accent',
    'accentHover',
    'accentContrast',
    'coverStart',
    'coverMid',
    'coverEnd',
    'coverStroke',
    'coverText',
    'coverMuted',
  ];
  for (const field of requiredHexFields) {
    const val = r[field];
    if (typeof val !== 'string' || !HEX_COLOR_RE.test(val)) {
      return null;
    }
  }
  const safeId = isValidThemeId(r.id) ? r.id : 'midnight-titanium';
  // Guard rgba / css string fields from injection characters (;, {, }, url(), etc.)
  const safeCssColorRe = /^(?:#[0-9a-fA-F]{6}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/;
  const cssFields: Array<keyof ThemePalette> = [
    'surface',
    'surfaceElevated',
    'surfaceSoft',
    'border',
    'borderStrong',
    'headerBg',
    'overlayBg',
  ];
  for (const field of cssFields) {
    const val = r[field];
    if (typeof val !== 'string' || !safeCssColorRe.test(val.trim())) {
      return null;
    }
  }

  return {
    id: safeId,
    mode: 'dark',
    bg: r.bg as string,
    bgAccent: r.bgAccent as string,
    surface: (r.surface as string).trim(),
    surfaceElevated: (r.surfaceElevated as string).trim(),
    surfaceSoft: (r.surfaceSoft as string).trim(),
    border: (r.border as string).trim(),
    borderStrong: (r.borderStrong as string).trim(),
    text: r.text as string,
    textMuted: r.textMuted as string,
    accent: r.accent as string,
    accentHover: r.accentHover as string,
    accentContrast: r.accentContrast as string,
    headerBg: (r.headerBg as string).trim(),
    overlayBg: (r.overlayBg as string).trim(),
    coverStart: r.coverStart as string,
    coverMid: r.coverMid as string,
    coverEnd: r.coverEnd as string,
    coverStroke: r.coverStroke as string,
    coverText: r.coverText as string,
    coverMuted: r.coverMuted as string,
    shadow: '0 20px 50px -24px rgba(0, 0, 0, 0.72)',
  };
}

function safeIsoDate(raw: unknown): string {
  if (typeof raw === 'string' && !Number.isNaN(Date.parse(raw))) {
    return new Date(Date.parse(raw)).toISOString();
  }
  return new Date().toISOString();
}

function sanitizeEventRecord(raw: unknown): EventRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' && SAFE_ID_RE.test(r.id) ? r.id : null;
  const fullName = sanitizeText(r.fullName, 80);
  if (!id || !fullName) return null;

  const month = Number(r.eventMonth);
  const day = Number(r.eventDay);
  const birthYear =
    typeof r.birthYear === 'number' &&
    Number.isInteger(r.birthYear) &&
    r.birthYear >= 1900 &&
    r.birthYear <= 2100
      ? r.birthYear
      : null;

  if (
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    !isValidCalendarDate(day, month, birthYear)
  ) {
    return null;
  }

  const shareRaw = (r.share && typeof r.share === 'object' ? r.share : {}) as Record<
    string,
    unknown
  >;
  const token =
    typeof shareRaw.token === 'string' && SAFE_TOKEN_RE.test(shareRaw.token)
      ? shareRaw.token
      : 'SLbackupToken01';
  const revokedTokens = Array.isArray(shareRaw.revokedTokens)
    ? shareRaw.revokedTokens
        .filter((t): t is string => typeof t === 'string' && SAFE_TOKEN_RE.test(t))
        .slice(0, 100)
    : [];

  const remRaw = (r.reminders && typeof r.reminders === 'object' ? r.reminders : {}) as Record<
    string,
    unknown
  >;
  const customCover = sanitizeImageUrl(r.customCoverDataUrl);
  const profilePhoto = sanitizeImageUrl(r.profilePhotoDataUrl);
  const lang: Language =
    typeof r.language === 'string' && SAFE_LANGUAGES.has(r.language)
      ? (r.language as Language)
      : 'fr';

  return {
    id,
    slug: sanitizeText(r.slug, 64) || slugifyName(fullName),
    firstName: sanitizeText(r.firstName, 40) || undefined,
    lastName: sanitizeText(r.lastName, 40) || undefined,
    fullName,
    eventTitle: sanitizeText(r.eventTitle, 60) || 'Anniversaire',
    eventMonth: month,
    eventDay: day,
    birthYear,
    personalMessage: sanitizeText(r.personalMessage, 500),
    language: lang,
    timezone: sanitizeTimezone(r.timezone),
    profilePhotoDataUrl: profilePhoto,
    coverMode: r.coverMode === 'custom' && customCover ? 'custom' : 'official',
    customCoverDataUrl: customCover,
    share: {
      enabled: Boolean(shareRaw.enabled),
      token,
      viewOnly: shareRaw.viewOnly !== false,
      allowDownload: Boolean(shareRaw.allowDownload),
      revokedTokens,
      updatedAt: safeIsoDate(shareRaw.updatedAt),
    },
    reminders: {
      enabled: Boolean(remRaw.enabled),
      days7: remRaw.days7 !== false,
      days3: remRaw.days3 !== false,
      days1: remRaw.days1 !== false,
      dayOf: remRaw.dayOf !== false,
      lastNotifiedKey: sanitizeText(remRaw.lastNotifiedKey, 64) || undefined,
    },
    isDemo: Boolean(r.isDemo),
    createdAt: safeIsoDate(r.createdAt),
    updatedAt: safeIsoDate(r.updatedAt),
  };
}

function sanitizeMemoryItem(raw: unknown, validEventIds: Set<string>): MemoryItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' && SAFE_ID_RE.test(r.id) ? r.id : null;
  const eventId = typeof r.eventId === 'string' && validEventIds.has(r.eventId) ? r.eventId : null;
  const dataUrl = sanitizeImageUrl(r.dataUrl);
  if (!id || !eventId || !dataUrl) return null;

  const thumbnailUrl = sanitizeImageUrl(r.thumbnailUrl) ?? dataUrl;
  const category: MemoryCategory =
    typeof r.category === 'string' && SAFE_CATEGORIES.has(r.category)
      ? (r.category as MemoryCategory)
      : 'other';

  return {
    id,
    eventId,
    title: sanitizeText(r.title, 100) || 'Souvenir',
    description: sanitizeText(r.description, 500),
    date: sanitizeText(r.date, 32),
    category,
    order: typeof r.order === 'number' && Number.isFinite(r.order) ? Math.max(0, Math.trunc(r.order)) : 0,
    mimeType: sanitizeText(r.mimeType, 32) || 'image/jpeg',
    fileSizeBytes:
      typeof r.fileSizeBytes === 'number' && Number.isFinite(r.fileSizeBytes)
        ? Math.max(0, Math.trunc(r.fileSizeBytes))
        : 0,
    width:
      typeof r.width === 'number' && Number.isFinite(r.width)
        ? Math.min(8000, Math.max(1, Math.trunc(r.width)))
        : 1200,
    height:
      typeof r.height === 'number' && Number.isFinite(r.height)
        ? Math.min(8000, Math.max(1, Math.trunc(r.height)))
        : 900,
    dataUrl,
    thumbnailUrl,
    allowShare: Boolean(r.allowShare),
    allowDownload: Boolean(r.allowDownload),
    isDemo: Boolean(r.isDemo),
    createdAt: safeIsoDate(r.createdAt),
    updatedAt: safeIsoDate(r.updatedAt),
  };
}

function sanitizeWishItem(raw: unknown, validEventIds: Set<string>): WishItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' && SAFE_ID_RE.test(r.id) ? r.id : null;
  const eventId = typeof r.eventId === 'string' && validEventIds.has(r.eventId) ? r.eventId : null;
  const authorName = sanitizeText(r.authorName, 60);
  const message = sanitizeText(r.message, 500);
  if (!id || !eventId || !authorName || !message) return null;

  return {
    id,
    eventId,
    authorName,
    relationship: sanitizeText(r.relationship, 40) || undefined,
    message,
    visible: r.visible !== false,
    isDemo: Boolean(r.isDemo),
    createdAt: safeIsoDate(r.createdAt),
  };
}

/**
 * Strictly validates and sanitizes a JSON backup payload before restoring into IndexedDB.
 */
export function validateBackupPayload(raw: unknown): BackupPayload {
  if (!raw || typeof raw !== 'object' || hasDangerousKeys(raw)) {
    throw new Error('INVALID_BACKUP');
  }
  const r = raw as Record<string, unknown>;
  if (r.app !== 'SIKU_LAKO' || !Array.isArray(r.events) || !Array.isArray(r.memories)) {
    throw new Error('INVALID_BACKUP');
  }
  if (r.events.length === 0 || r.events.length > MAX_BACKUP_EVENTS) {
    throw new Error('INVALID_BACKUP');
  }
  if (r.memories.length > MAX_BACKUP_MEMORIES) {
    throw new Error('INVALID_BACKUP');
  }
  const rawWishes = Array.isArray(r.wishes) ? r.wishes : [];
  if (rawWishes.length > MAX_BACKUP_WISHES) {
    throw new Error('INVALID_BACKUP');
  }

  const events: EventRecord[] = [];
  for (const item of r.events) {
    const sanitized = sanitizeEventRecord(item);
    if (sanitized) events.push(sanitized);
  }
  if (events.length === 0) {
    throw new Error('INVALID_BACKUP');
  }

  const validEventIds = new Set(events.map((e) => e.id));
  const memories: MemoryItem[] = [];
  for (const item of r.memories) {
    const sanitized = sanitizeMemoryItem(item, validEventIds);
    if (sanitized) memories.push(sanitized);
  }

  const wishes: WishItem[] = [];
  for (const item of rawWishes) {
    const sanitized = sanitizeWishItem(item, validEventIds);
    if (sanitized) wishes.push(sanitized);
  }

  const settingsRaw = (r.settings && typeof r.settings === 'object'
    ? r.settings
    : {}) as Record<string, unknown>;
  const ownerRaw = (settingsRaw.owner && typeof settingsRaw.owner === 'object'
    ? settingsRaw.owner
    : {}) as Record<string, unknown>;

  const safeLanguage: Language =
    typeof settingsRaw.language === 'string' && SAFE_LANGUAGES.has(settingsRaw.language)
      ? (settingsRaw.language as Language)
      : 'fr';
  const safeThemeId: ThemeId = isValidThemeId(settingsRaw.themeId)
    ? settingsRaw.themeId
    : 'midnight-titanium';
  const safeCustomTheme = sanitizeCustomTheme(settingsRaw.customTheme) ?? {...DEFAULT_CUSTOM_THEME};
  const safeActiveId =
    typeof settingsRaw.activeEventId === 'string' && validEventIds.has(settingsRaw.activeEventId)
      ? settingsRaw.activeEventId
      : events[0].id;

  const settings: AppSettings = {
    activeEventId: safeActiveId,
    language: safeLanguage,
    themeId: safeThemeId,
    customTheme: safeCustomTheme,
    onboardingCompleted: Boolean(settingsRaw.onboardingCompleted),
    owner: {
      displayName: sanitizeText(ownerRaw.displayName, 80) || 'Espace personnel',
      email: sanitizeText(ownerRaw.email, 120),
      city: sanitizeText(ownerRaw.city, 80),
      createdAt: safeIsoDate(ownerRaw.createdAt),
    },
  };

  return {
    app: 'SIKU_LAKO',
    schemaVersion: 2,
    exportedAt: safeIsoDate(r.exportedAt),
    settings,
    events,
    memories,
    wishes,
  };
}
