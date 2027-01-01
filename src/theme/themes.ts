import type {
  CustomThemeConfig,
  PresetThemeId,
  ThemeId,
  ThemeMode,
  ThemePalette,
} from '../types/siku';

const THEME_CACHE_KEY = 'siku_lako_theme_cache_v2';

function normalizeHex(input: string, fallback = '#071426'): string {
  const cleaned = input.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) return cleaned.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = cleaned[1];
    const g = cleaned[2];
    const b = cleaned[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = normalizeHex(hex).slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratioB));
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
    .toString(16)
    .padStart(2, '0')}`;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getReadableOnColor(hex: string): string {
  return relativeLuminance(hex) > 0.42 ? '#0B1626' : '#F8FAFC';
}

export interface PresetThemeDefinition {
  id: PresetThemeId;
  nameKey: PresetThemeId;
  mode: ThemeMode;
  swatches: [string, string, string, string];
  palette: ThemePalette;
}

export const PRESET_THEMES: PresetThemeDefinition[] = [
  {
    id: 'midnight-titanium',
    nameKey: 'midnight-titanium',
    mode: 'dark',
    swatches: ['#071426', '#133258', '#DCE4EC', '#9EB0C4'],
    palette: {
      id: 'midnight-titanium',
      mode: 'dark',
      bg: '#071426',
      bgAccent: '#133258',
      surface: 'rgba(16, 43, 73, 0.56)',
      surfaceElevated: 'rgba(20, 50, 86, 0.72)',
      surfaceSoft: 'rgba(16, 43, 73, 0.34)',
      border: 'rgba(220, 228, 236, 0.14)',
      borderStrong: 'rgba(220, 228, 236, 0.36)',
      text: '#F3F6FA',
      textMuted: '#A7B6C8',
      accent: '#DCE4EC',
      accentHover: '#FFFFFF',
      accentContrast: '#071426',
      headerBg: 'rgba(7, 20, 38, 0.76)',
      overlayBg: 'rgba(5, 14, 28, 0.8)',
      coverStart: '#1A4270',
      coverMid: '#0F2A48',
      coverEnd: '#071426',
      coverStroke: '#DCE4EC',
      coverText: '#F3F6FA',
      coverMuted: '#A7B6C8',
      shadow: '0 20px 48px -24px rgba(2, 8, 18, 0.72)',
    },
  },
  {
    id: 'obsidian-champagne',
    nameKey: 'obsidian-champagne',
    mode: 'dark',
    swatches: ['#0C0E13', '#23201E', '#E8D4B0', '#B5AA96'],
    palette: {
      id: 'obsidian-champagne',
      mode: 'dark',
      bg: '#0C0E13',
      bgAccent: '#25211D',
      surface: 'rgba(24, 26, 33, 0.68)',
      surfaceElevated: 'rgba(32, 35, 44, 0.86)',
      surfaceSoft: 'rgba(24, 26, 33, 0.42)',
      border: 'rgba(232, 212, 176, 0.14)',
      borderStrong: 'rgba(232, 212, 176, 0.38)',
      text: '#F5F4F1',
      textMuted: '#AEA89C',
      accent: '#E8D4B0',
      accentHover: '#F5E7CE',
      accentContrast: '#13151A',
      headerBg: 'rgba(12, 14, 19, 0.8)',
      overlayBg: 'rgba(8, 10, 14, 0.84)',
      coverStart: '#2A2520',
      coverMid: '#181A20',
      coverEnd: '#0C0E13',
      coverStroke: '#E8D4B0',
      coverText: '#F5F4F1',
      coverMuted: '#BDB3A1',
      shadow: '0 20px 48px -24px rgba(0, 0, 0, 0.76)',
    },
  },
  {
    id: 'slate-cobalt',
    nameKey: 'slate-cobalt',
    mode: 'dark',
    swatches: ['#081120', '#19355D', '#8CC4FF', '#92A9C5'],
    palette: {
      id: 'slate-cobalt',
      mode: 'dark',
      bg: '#081120',
      bgAccent: '#19355D',
      surface: 'rgba(18, 33, 58, 0.62)',
      surfaceElevated: 'rgba(24, 43, 74, 0.82)',
      surfaceSoft: 'rgba(18, 33, 58, 0.38)',
      border: 'rgba(140, 196, 255, 0.15)',
      borderStrong: 'rgba(140, 196, 255, 0.4)',
      text: '#EEF5FC',
      textMuted: '#99B0CA',
      accent: '#8CC4FF',
      accentHover: '#B8DAFF',
      accentContrast: '#071120',
      headerBg: 'rgba(8, 17, 32, 0.78)',
      overlayBg: 'rgba(5, 11, 22, 0.84)',
      coverStart: '#1D3E6D',
      coverMid: '#102442',
      coverEnd: '#081120',
      coverStroke: '#8CC4FF',
      coverText: '#EEF5FC',
      coverMuted: '#99B0CA',
      shadow: '0 20px 48px -24px rgba(3, 8, 18, 0.72)',
    },
  },
  {
    id: 'graphite-aurora',
    nameKey: 'graphite-aurora',
    mode: 'dark',
    swatches: ['#081313', '#153431', '#8BE0C7', '#94B3AC'],
    palette: {
      id: 'graphite-aurora',
      mode: 'dark',
      bg: '#081313',
      bgAccent: '#153431',
      surface: 'rgba(16, 36, 35, 0.6)',
      surfaceElevated: 'rgba(21, 46, 44, 0.82)',
      surfaceSoft: 'rgba(16, 36, 35, 0.36)',
      border: 'rgba(139, 224, 199, 0.15)',
      borderStrong: 'rgba(139, 224, 199, 0.38)',
      text: '#EFF7F5',
      textMuted: '#96B5AE',
      accent: '#8BE0C7',
      accentHover: '#B7F0DF',
      accentContrast: '#071514',
      headerBg: 'rgba(8, 19, 19, 0.78)',
      overlayBg: 'rgba(4, 12, 12, 0.84)',
      coverStart: '#1A423E',
      coverMid: '#102826',
      coverEnd: '#081313',
      coverStroke: '#8BE0C7',
      coverText: '#EFF7F5',
      coverMuted: '#96B5AE',
      shadow: '0 20px 48px -24px rgba(0, 10, 10, 0.74)',
    },
  },
  {
    id: 'eclipse-platinum',
    nameKey: 'eclipse-platinum',
    mode: 'dark',
    swatches: ['#0A0C10', '#1E232D', '#E4E8F0', '#9CA5B4'],
    palette: {
      id: 'eclipse-platinum',
      mode: 'dark',
      bg: '#0A0C10',
      bgAccent: '#1E232D',
      surface: 'rgba(22, 26, 34, 0.66)',
      surfaceElevated: 'rgba(30, 35, 45, 0.86)',
      surfaceSoft: 'rgba(22, 26, 34, 0.4)',
      border: 'rgba(228, 232, 240, 0.13)',
      borderStrong: 'rgba(228, 232, 240, 0.34)',
      text: '#F4F6FA',
      textMuted: '#9EA8B8',
      accent: '#E4E8F0',
      accentHover: '#FFFFFF',
      accentContrast: '#0A0C10',
      headerBg: 'rgba(10, 12, 16, 0.8)',
      overlayBg: 'rgba(6, 8, 12, 0.85)',
      coverStart: '#232936',
      coverMid: '#141820',
      coverEnd: '#0A0C10',
      coverStroke: '#E4E8F0',
      coverText: '#F4F6FA',
      coverMuted: '#9EA8B8',
      shadow: '0 20px 48px -24px rgba(0, 0, 0, 0.8)',
    },
  },
  {
    id: 'velvet-indigo',
    nameKey: 'velvet-indigo',
    mode: 'dark',
    swatches: ['#0B0A1A', '#222048', '#B6BEFF', '#A2A6CC'],
    palette: {
      id: 'velvet-indigo',
      mode: 'dark',
      bg: '#0B0A1A',
      bgAccent: '#222048',
      surface: 'rgba(23, 21, 50, 0.6)',
      surfaceElevated: 'rgba(31, 29, 64, 0.82)',
      surfaceSoft: 'rgba(23, 21, 50, 0.36)',
      border: 'rgba(182, 190, 255, 0.16)',
      borderStrong: 'rgba(182, 190, 255, 0.4)',
      text: '#F2F3FD',
      textMuted: '#A5A9CE',
      accent: '#B6BEFF',
      accentHover: '#D4D9FF',
      accentContrast: '#0C0B1C',
      headerBg: 'rgba(11, 10, 26, 0.78)',
      overlayBg: 'rgba(7, 6, 18, 0.84)',
      coverStart: '#292658',
      coverMid: '#161436',
      coverEnd: '#0B0A1A',
      coverStroke: '#B6BEFF',
      coverText: '#F2F3FD',
      coverMuted: '#A5A9CE',
      shadow: '0 20px 48px -24px rgba(4, 3, 14, 0.78)',
    },
  },
];

export const DEFAULT_CUSTOM_THEME: CustomThemeConfig = {
  mode: 'dark',
  bg: '#08111D',
  surface: '#122238',
  text: '#F2F5F8',
  accent: '#9EC5F2',
};

export function buildCustomPalette(custom: CustomThemeConfig): ThemePalette {
  // Force dark-first Liquid Glass calibration
  const bg = normalizeHex(custom.bg, DEFAULT_CUSTOM_THEME.bg);
  const surfaceHex = normalizeHex(custom.surface, DEFAULT_CUSTOM_THEME.surface);
  const text = normalizeHex(custom.text, DEFAULT_CUSTOM_THEME.text);
  const accent = normalizeHex(custom.accent, DEFAULT_CUSTOM_THEME.accent);
  const isDark = custom.mode !== 'light';

  return {
    id: 'custom',
    mode: isDark ? 'dark' : 'light',
    bg,
    bgAccent: mixHex(bg, accent, isDark ? 0.24 : 0.13),
    surface: hexToRgba(surfaceHex, isDark ? 0.68 : 0.84),
    surfaceElevated: surfaceHex,
    surfaceSoft: hexToRgba(surfaceHex, isDark ? 0.4 : 0.56),
    border: hexToRgba(text, isDark ? 0.15 : 0.12),
    borderStrong: hexToRgba(accent, isDark ? 0.44 : 0.36),
    text,
    textMuted: mixHex(text, bg, isDark ? 0.34 : 0.42),
    accent,
    accentHover: mixHex(accent, isDark ? '#FFFFFF' : '#000000', 0.14),
    accentContrast: getReadableOnColor(accent),
    headerBg: hexToRgba(bg, 0.82),
    overlayBg: hexToRgba(isDark ? '#050A14' : text, isDark ? 0.82 : 0.56),
    coverStart: mixHex(bg, accent, isDark ? 0.32 : 0.16),
    coverMid: mixHex(bg, surfaceHex, isDark ? 0.42 : 0.35),
    coverEnd: isDark ? bg : mixHex(bg, accent, 0.24),
    coverStroke: accent,
    coverText: text,
    coverMuted: mixHex(text, bg, 0.36),
    shadow: isDark
      ? '0 20px 48px -24px rgba(0, 0, 0, 0.74)'
      : '0 16px 40px -24px rgba(15, 23, 42, 0.18)',
  };
}

export function resolveThemePalette(
  themeId: ThemeId,
  customTheme: CustomThemeConfig,
): ThemePalette {
  if (themeId === 'custom') {
    return buildCustomPalette(
      customTheme.mode === 'light' ? DEFAULT_CUSTOM_THEME : customTheme,
    );
  }
  return (
    PRESET_THEMES.find((preset) => preset.id === themeId)?.palette ??
    PRESET_THEMES[0].palette
  );
}

export function applyThemeToDocument(palette: ThemePalette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = palette.mode === 'dark';
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = palette.mode;

  // Derive Liquid Glass hierarchy tokens from each theme's base palette
  const glassPrimary = isDark
    ? hexToRgba(mixHex(palette.bg, palette.bgAccent, 0.55), 0.72)
    : hexToRgba('#FFFFFF', 0.76);
  const glassSecondary = isDark
    ? hexToRgba(mixHex(palette.bg, palette.bgAccent, 0.68), 0.54)
    : hexToRgba('#FFFFFF', 0.68);
  const glassSubtle = isDark
    ? hexToRgba(mixHex(palette.bg, palette.bgAccent, 0.42), 0.34)
    : hexToRgba('#FFFFFF', 0.46);
  const glassSolid = isDark
    ? mixHex(palette.bg, palette.bgAccent, 0.32)
    : '#FFFFFF';
  const glassFallback = isDark
    ? mixHex(palette.bg, palette.bgAccent, 0.44)
    : mixHex(palette.bg, '#FFFFFF', 0.85);
  const glassHighlight = isDark
    ? 'rgba(255, 255, 255, 0.16)'
    : 'rgba(255, 255, 255, 0.92)';
  const glassRim = isDark
    ? 'rgba(255, 255, 255, 0.08)'
    : 'rgba(255, 255, 255, 0.65)';
  const glassShadowPrimary = isDark
    ? '0 24px 60px -24px rgba(0, 0, 0, 0.68), 0 4px 16px -6px rgba(0, 0, 0, 0.42)'
    : '0 20px 50px -24px rgba(15, 23, 42, 0.16), 0 2px 10px -2px rgba(15, 23, 42, 0.06)';
  const glassShadowSecondary = isDark
    ? '0 16px 40px -22px rgba(0, 0, 0, 0.55), 0 2px 8px -2px rgba(0, 0, 0, 0.32)'
    : '0 12px 32px -20px rgba(15, 23, 42, 0.12), 0 1px 4px rgba(15, 23, 42, 0.04)';
  const orb1 = isDark
    ? hexToRgba(mixHex(palette.bgAccent, palette.accent, 0.35), 0.38)
    : hexToRgba(mixHex(palette.bgAccent, palette.accent, 0.25), 0.55);
  const orb2 = isDark
    ? hexToRgba(palette.accent, 0.11)
    : hexToRgba(palette.accent, 0.09);

  const vars: Record<string, string> = {
    '--sl-bg': palette.bg,
    '--sl-bg-accent': palette.bgAccent,
    '--sl-surface': glassSecondary,
    '--sl-surface-elevated': glassSolid,
    '--sl-surface-soft': glassSubtle,
    '--sl-glass-primary': glassPrimary,
    '--sl-glass-secondary': glassSecondary,
    '--sl-glass-subtle': glassSubtle,
    '--sl-glass-solid': glassSolid,
    '--sl-glass-fallback': glassFallback,
    '--sl-glass-highlight': glassHighlight,
    '--sl-glass-rim': glassRim,
    '--sl-glass-shadow-primary': glassShadowPrimary,
    '--sl-glass-shadow-secondary': glassShadowSecondary,
    '--sl-glass-blur-primary': '22px',
    '--sl-glass-blur-secondary': '14px',
    '--sl-glass-blur-subtle': '8px',
    '--sl-orb-1': orb1,
    '--sl-orb-2': orb2,
    '--sl-border': palette.border,
    '--sl-border-strong': palette.borderStrong,
    '--sl-text': palette.text,
    '--sl-text-muted': palette.textMuted,
    '--sl-accent': palette.accent,
    '--sl-accent-hover': palette.accentHover,
    '--sl-accent-contrast': palette.accentContrast,
    '--sl-header-bg': glassPrimary,
    '--sl-overlay-bg': palette.overlayBg,
    '--sl-cover-start': palette.coverStart,
    '--sl-cover-mid': palette.coverMid,
    '--sl-cover-end': palette.coverEnd,
    '--sl-cover-stroke': palette.coverStroke,
    '--sl-cover-text': palette.coverText,
    '--sl-cover-muted': palette.coverMuted,
    '--sl-shadow': glassShadowSecondary,
    '--sl-input-bg': isDark ? 'rgba(6, 14, 26, 0.62)' : 'rgba(255, 255, 255, 0.94)',
    '--sl-subtle-tint': isDark ? 'rgba(255, 255, 255, 0.065)' : 'rgba(15, 23, 42, 0.045)',
  };

  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', palette.bg);
  }

  try {
    localStorage.setItem(THEME_CACHE_KEY, JSON.stringify(palette));
  } catch {
    // ignore storage errors
  }
}

export function hydrateCachedTheme(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(THEME_CACHE_KEY);
    if (raw && raw.length <= 8192) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const hexRe = /^#[0-9a-fA-F]{6}$/;
      const cssColorRe =
        /^(?:#[0-9a-fA-F]{6}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/;
      const hexKeys = [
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
      const cssKeys = [
        'surface',
        'surfaceElevated',
        'surfaceSoft',
        'border',
        'borderStrong',
        'headerBg',
        'overlayBg',
      ];
      const hasForbidden =
        !parsed ||
        typeof parsed !== 'object' ||
        parsed.mode !== 'dark' ||
        Object.keys(parsed).some(
          (k) => k === '__proto__' || k === 'constructor' || k === 'prototype',
        ) ||
        !hexKeys.every((k) => typeof parsed[k] === 'string' && hexRe.test(parsed[k] as string)) ||
        !cssKeys.every(
          (k) =>
            typeof parsed[k] === 'string' && cssColorRe.test((parsed[k] as string).trim()),
        );
      if (!hasForbidden) {
        applyThemeToDocument({
          ...(parsed as unknown as ThemePalette),
          shadow: '0 20px 50px -24px rgba(0, 0, 0, 0.72)',
        });
        return;
      }
      localStorage.removeItem(THEME_CACHE_KEY);
    }
  } catch {
    // fallback to default
  }
  applyThemeToDocument(PRESET_THEMES[0].palette);
}
