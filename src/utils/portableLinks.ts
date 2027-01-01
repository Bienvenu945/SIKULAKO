import type {
  CustomThemeConfig,
  EventRecord,
  Language,
  PortableSharePayload,
  PortableWishPayload,
  ThemeId,
} from '../types/siku';
import {isValidCalendarDate, slugifyName} from './dateCountdown';
import {
  isValidThemeId,
  SAFE_TOKEN_RE,
  safeJsonParse,
  sanitizeCustomTheme,
  sanitizeText,
  sanitizeTimezone,
} from './security';

const VALID_LANGUAGES: ReadonlySet<string> = new Set(['fr', 'en', 'sw']);
const MAX_ENCODED_FRAGMENT_CHARS = 8192;
const MAX_DECODED_BYTES = 6144;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '==='.slice((normalized.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeJsonPayload(payload: object): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

function decodeJsonPayload(encoded: string): unknown {
  if (!encoded || encoded.length > MAX_ENCODED_FRAGMENT_CHARS) {
    throw new Error('PAYLOAD_TOO_LARGE');
  }
  const bytes = base64UrlToBytes(encoded);
  if (bytes.byteLength > MAX_DECODED_BYTES) {
    throw new Error('PAYLOAD_TOO_LARGE');
  }
  const json = new TextDecoder().decode(bytes);
  return safeJsonParse(json, MAX_DECODED_BYTES);
}

export function clampText(value: unknown, maxLen: number): string {
  return sanitizeText(value, maxLen);
}

function getAppOrigin(): string {
  if (typeof window === 'undefined') {
    return 'https://siku-lako.vercel.app';
  }
  return `${window.location.origin}${window.location.pathname}`;
}

export function encodeSharePayload(
  event: EventRecord,
  themeId: ThemeId,
  customTheme?: CustomThemeConfig,
): string {
  // Strictly public event fields only — never email, city, or personal photos.
  const payload: PortableSharePayload = {
    v: 1,
    n: clampText(event.fullName, 80),
    t: clampText(event.eventTitle, 60) || 'Anniversaire',
    m: Math.min(12, Math.max(1, Math.trunc(event.eventMonth))),
    d: Math.min(31, Math.max(1, Math.trunc(event.eventDay))),
    tz: sanitizeTimezone(event.timezone),
    msg: clampText(event.personalMessage, 360),
    lang: VALID_LANGUAGES.has(event.language) ? event.language : 'fr',
    th: isValidThemeId(themeId) ? themeId : 'midnight-titanium',
    tok: clampText(event.share.token, 48),
    sl: clampText(event.slug || slugifyName(event.fullName), 64),
  };

  if (typeof event.birthYear === 'number' && Number.isInteger(event.birthYear)) {
    payload.by = event.birthYear;
  }
  if (payload.th === 'custom' && customTheme) {
    payload.ct = {
      mode: customTheme.mode,
      bg: customTheme.bg,
      surface: customTheme.surface,
      text: customTheme.text,
      accent: customTheme.accent,
    };
  }

  return encodeJsonPayload(payload);
}

export function decodeShareFragment(fragmentOrHash: string): PortableSharePayload | null {
  const cleanHash = fragmentOrHash.startsWith('#') ? fragmentOrHash.slice(1) : fragmentOrHash;
  if (!cleanHash.startsWith('s=')) return null;
  const encoded = cleanHash.slice(2).split('&')[0];
  if (!encoded) return null;

  try {
    const raw = decodeJsonPayload(encoded);
    if (!raw || typeof raw !== 'object') return null;
    const r = raw as Record<string, unknown>;
    if (r.v !== 1) return null;

    const fullName = clampText(r.n, 80);
    if (!fullName) return null;

    const month = Number(r.m);
    const day = Number(r.d);
    const birthYear =
      typeof r.by === 'number' && Number.isInteger(r.by) && r.by >= 1900 && r.by <= 2100
        ? r.by
        : null;

    if (
      !Number.isInteger(month) ||
      !Number.isInteger(day) ||
      !isValidCalendarDate(day, month, birthYear)
    ) {
      return null;
    }

    const token = clampText(r.tok, 48);
    if (!token || !SAFE_TOKEN_RE.test(token)) return null;

    const lang: Language =
      typeof r.lang === 'string' && VALID_LANGUAGES.has(r.lang) ? (r.lang as Language) : 'fr';

    const th: ThemeId = isValidThemeId(r.th) ? r.th : 'midnight-titanium';
    const ct = th === 'custom' ? sanitizeCustomTheme(r.ct) : undefined;

    return {
      v: 1,
      n: fullName,
      t: clampText(r.t, 60) || 'Anniversaire',
      m: month,
      d: day,
      by: birthYear,
      tz: sanitizeTimezone(r.tz),
      msg: clampText(r.msg, 360),
      lang,
      th: th === 'custom' && !ct ? 'midnight-titanium' : th,
      ct,
      tok: token,
      sl: clampText(r.sl, 64) || slugifyName(fullName),
    };
  } catch {
    return null;
  }
}

export function buildPortableShareUrl(
  event: EventRecord,
  themeId: ThemeId,
  customTheme?: CustomThemeConfig,
): string {
  const encoded = encodeSharePayload(event, themeId, customTheme);
  return `${getAppOrigin()}#s=${encoded}`;
}

export function payloadToGuestEvent(payload: PortableSharePayload): EventRecord {
  const nowIso = new Date().toISOString();
  const slug = payload.sl || slugifyName(payload.n);
  return {
    id: `portable-${slug}-${payload.tok.slice(0, 8)}`,
    slug,
    fullName: payload.n,
    eventTitle: payload.t,
    eventMonth: payload.m,
    eventDay: payload.d,
    birthYear: payload.by ?? null,
    personalMessage: payload.msg,
    language: payload.lang,
    timezone: payload.tz,
    coverMode: 'official',
    share: {
      enabled: true,
      token: payload.tok,
      viewOnly: true,
      allowDownload: false,
      revokedTokens: [],
      updatedAt: nowIso,
    },
    reminders: {
      enabled: false,
      days7: false,
      days3: false,
      days1: false,
      dayOf: false,
    },
    isDemo: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function encodeWishPayload(input: {
  eventSlug: string;
  authorName: string;
  relationship?: string;
  message: string;
  createdAt?: string;
}): string {
  const payload: PortableWishPayload = {
    v: 1,
    slug: clampText(input.eventSlug, 64) || 'siku-lako',
    a: clampText(input.authorName, 60),
    msg: clampText(input.message, 500),
    at: input.createdAt && !Number.isNaN(Date.parse(input.createdAt))
      ? input.createdAt
      : new Date().toISOString(),
  };
  const rel = clampText(input.relationship, 40);
  if (rel) {
    payload.r = rel;
  }
  return encodeJsonPayload(payload);
}

export function decodeWishFragment(fragmentOrHash: string): PortableWishPayload | null {
  const cleanHash = fragmentOrHash.startsWith('#') ? fragmentOrHash.slice(1) : fragmentOrHash;
  if (!cleanHash.startsWith('w=')) return null;
  const encoded = cleanHash.slice(2).split('&')[0];
  if (!encoded) return null;

  try {
    const raw = decodeJsonPayload(encoded);
    if (!raw || typeof raw !== 'object') return null;
    const r = raw as Record<string, unknown>;
    if (r.v !== 1) return null;
    const author = clampText(r.a, 60);
    const msg = clampText(r.msg, 500);
    if (!author || !msg) return null;

    const atRaw = typeof r.at === 'string' && !Number.isNaN(Date.parse(r.at))
      ? r.at
      : new Date().toISOString();

    return {
      v: 1,
      slug: clampText(r.slug, 64),
      a: author,
      r: clampText(r.r, 40) || undefined,
      msg,
      at: atRaw,
    };
  } catch {
    return null;
  }
}

export function buildWishReturnUrl(input: {
  eventSlug: string;
  authorName: string;
  relationship?: string;
  message: string;
  createdAt?: string;
}): string {
  const encoded = encodeWishPayload(input);
  return `${getAppOrigin()}#w=${encoded}`;
}
