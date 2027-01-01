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
    swatches: ['#071426', '#102B49', '#D9E0E7', '#A9B5C2'],
    palette: {
      id: 'midnight-titanium',
      mode: 'dark',
      bg: '#071426',
      bgAccent: '#133258',
      surface: 'rgba(16, 43, 73, 0.56)',
      surfaceElevated: 'rgba(20, 50, 86, 0.72)',
      surfaceSoft: 'rgba(16, 43, 73, 0.34)',
      border: 'rgba(217, 224, 231, 0.14)',
      borderStrong: 'rgba(217, 224, 231, 0.34)',
      text: '#F2F5F8',
      textMuted: '#A9B5C2',
      accent: '#D9E0E7',
      accentHover: '#F2F5F8',
      accentContrast: '#071426',
      headerBg: 'rgba(7, 20, 38, 0.84)',
      overlayBg: 'rgba(7, 20, 38, 0.82)',
      coverStart: '#173A63',
      coverMid: '#102B49',
      coverEnd: '#071426',
      coverStroke: '#D9E0E7',
      coverText: '#F2F5F8',
      coverMuted: '#A9B5C2',
      shadow: '0 18px 45px -24px rgba(2, 8, 18, 0.65)',
    },
  },
  {
    id: 'ivory-light',
    nameKey: 'ivory-light',
    mode: 'light',
    swatches: ['#F6F4EF', '#FFFFFF', '#132A46', '#616E7C'],
    palette: {
      id: 'ivory-light',
      mode: 'light',
      bg: '#F6F4EF',
      bgAccent: '#E7E2D7',
      surface: 'rgba(255, 255, 255, 0.86)',
      surfaceElevated: '#FFFFFF',
      surfaceSoft: 'rgba(255, 255, 255, 0.62)',
      border: 'rgba(19, 42, 70, 0.11)',
      borderStrong: 'rgba(19, 42, 70, 0.28)',
      text: '#132238',
      textMuted: '#5C6978',
      accent: '#132A46',
      accentHover: '#0A1A2E',
      accentContrast: '#F8FAFC',
      headerBg: 'rgba(246, 244, 239, 0.88)',
      overlayBg: 'rgba(19, 34, 56, 0.56)',
      coverStart: '#ECE7DC',
      coverMid: '#DFD8CA',
      coverEnd: '#CEC5B4',
      coverStroke: '#132A46',
      coverText: '#132238',
      coverMuted: '#4A596A',
      shadow: '0 16px 40px -24px rgba(19, 34, 56, 0.18)',
    },
  },
  {
    id: 'arctic-silver',
    nameKey: 'arctic-silver',
    mode: 'light',
    swatches: ['#F1F4F8', '#FFFFFF', '#1D4E7A', '#586777'],
    palette: {
      id: 'arctic-silver',
      mode: 'light',
      bg: '#F1F4F8',
      bgAccent: '#DCE6F2',
      surface: 'rgba(255, 255, 255, 0.88)',
      surfaceElevated: '#FFFFFF',
      surfaceSoft: 'rgba(255, 255, 255, 0.65)',
      border: 'rgba(15, 34, 58, 0.11)',
      borderStrong: 'rgba(29, 78, 122, 0.34)',
      text: '#0F223A',
      textMuted: '#566575',
      accent: '#1D4E7A',
      accentHover: '#153C60',
      accentContrast: '#FFFFFF',
      headerBg: 'rgba(241, 244, 248, 0.88)',
      overlayBg: 'rgba(15, 34, 58, 0.58)',
      coverStart: '#E8EEF5',
      coverMid: '#D6E2EE',
      coverEnd: '#C1D1E2',
      coverStroke: '#1D4E7A',
      coverText: '#0F223A',
      coverMuted: '#465A70',
      shadow: '0 16px 40px -24px rgba(15, 34, 58, 0.16)',
    },
  },
  {
    id: 'obsidian-champagne',
    nameKey: 'obsidian-champagne',
    mode: 'dark',
    swatches: ['#0E1116', '#181D25', '#E6D3B3', '#9EA7B3'],
    palette: {
      id: 'obsidian-champagne',
      mode: 'dark',
      bg: '#0E1116',
      bgAccent: '#23242A',
      surface: 'rgba(24, 29, 37, 0.78)',
      surfaceElevated: 'rgba(32, 38, 49, 0.86)',
      surfaceSoft: 'rgba(24, 29, 37, 0.48)',
      border: 'rgba(230, 211, 179, 0.14)',
      borderStrong: 'rgba(230, 211, 179, 0.36)',
      text: '#F4F5F7',
      textMuted: '#A1AAB6',
      accent: '#E6D3B3',
      accentHover: '#F1E3CB',
      accentContrast: '#14171D',
      headerBg: 'rgba(14, 17, 22, 0.86)',
      overlayBg: 'rgba(10, 12, 16, 0.84)',
      coverStart: '#23262E',
      coverMid: '#181C23',
      coverEnd: '#0E1116',
      coverStroke: '#E6D3B3',
      coverText: '#F4F5F7',
      coverMuted: '#B8B0A0',
      shadow: '0 18px 45px -24px rgba(0, 0, 0, 0.72)',
    },
  },
  {
    id: 'mineral-sage',
    nameKey: 'mineral-sage',
    mode: 'light',
    swatches: ['#F3F6F4', '#FFFFFF', '#265445', '#5A6D65'],
    palette: {
      id: 'mineral-sage',
      mode: 'light',
      bg: '#F3F6F4',
      bgAccent: '#DFEAE3',
      surface: 'rgba(255, 255, 255, 0.88)',
      surfaceElevated: '#FFFFFF',
      surfaceSoft: 'rgba(255, 255, 255, 0.65)',
      border: 'rgba(26, 46, 38, 0.11)',
      borderStrong: 'rgba(38, 84, 69, 0.34)',
      text: '#162922',
      textMuted: '#546860',
      accent: '#265445',
      accentHover: '#1B4034',
      accentContrast: '#F8FAF9',
      headerBg: 'rgba(243, 246, 244, 0.88)',
      overlayBg: 'rgba(22, 41, 34, 0.56)',
      coverStart: '#E6EFE9',
      coverMid: '#D4E2DA',
      coverEnd: '#BCCFC4',
      coverStroke: '#265445',
      coverText: '#162922',
      coverMuted: '#425B51',
      shadow: '0 16px 40px -24px rgba(22, 41, 34, 0.15)',
    },
  },
  {
    id: 'slate-cobalt',
    nameKey: 'slate-cobalt',
    mode: 'dark',
    swatches: ['#0B1220', '#142238', '#9EC5F2', '#95A6BC'],
    palette: {
      id: 'slate-cobalt',
      mode: 'dark',
      bg: '#0B1220',
      bgAccent: '#1B355C',
      surface: 'rgba(20, 34, 56, 0.66)',
      surfaceElevated: 'rgba(26, 44, 72, 0.8)',
      surfaceSoft: 'rgba(20, 34, 56, 0.4)',
      border: 'rgba(158, 197, 242, 0.15)',
      borderStrong: 'rgba(158, 197, 242, 0.36)',
      text: '#EFF4FA',
      textMuted: '#9BAEC4',
      accent: '#9EC5F2',
      accentHover: '#C2DCFA',
      accentContrast: '#0B1220',
      headerBg: 'rgba(11, 18, 32, 0.85)',
      overlayBg: 'rgba(7, 12, 22, 0.84)',
      coverStart: '#1D375E',
      coverMid: '#132642',
      coverEnd: '#0B1220',
      coverStroke: '#9EC5F2',
      coverText: '#EFF4FA',
      coverMuted: '#9BAEC4',
      shadow: '0 18px 45px -24px rgba(3, 8, 18, 0.68)',
    },
  },
];

export const DEFAULT_CUSTOM_THEME: CustomThemeConfig = {
  mode: 'light',
  bg: '#F4F6F9',
  surface: '#FFFFFF',
  text: '#102138',
  accent: '#1E4E79',
};

export function buildCustomPalette(custom: CustomThemeConfig): ThemePalette {
  const bg = normalizeHex(custom.bg, DEFAULT_CUSTOM_THEME.bg);
  const surfaceHex = normalizeHex(custom.surface, DEFAULT_CUSTOM_THEME.surface);
  const text = normalizeHex(custom.text, DEFAULT_CUSTOM_THEME.text);
  const accent = normalizeHex(custom.accent, DEFAULT_CUSTOM_THEME.accent);
  const isDark = custom.mode === 'dark';

  return {
    id: 'custom',
    mode: custom.mode,
    bg,
    bgAccent: mixHex(bg, accent, isDark ? 0.24 : 0.13),
    surface: hexToRgba(surfaceHex, isDark ? 0.72 : 0.88),
    surfaceElevated: surfaceHex,
    surfaceSoft: hexToRgba(surfaceHex, isDark ? 0.44 : 0.62),
    border: hexToRgba(text, isDark ? 0.16 : 0.11),
    borderStrong: hexToRgba(accent, isDark ? 0.46 : 0.36),
    text,
    textMuted: mixHex(text, bg, isDark ? 0.34 : 0.42),
    accent,
    accentHover: mixHex(accent, isDark ? '#FFFFFF' : '#000000', 0.14),
    accentContrast: getReadableOnColor(accent),
    headerBg: hexToRgba(bg, 0.86),
    overlayBg: hexToRgba(isDark ? '#050A14' : text, isDark ? 0.82 : 0.56),
    coverStart: mixHex(bg, accent, isDark ? 0.32 : 0.16),
    coverMid: mixHex(bg, surfaceHex, isDark ? 0.42 : 0.35),
    coverEnd: isDark ? bg : mixHex(bg, accent, 0.24),
    coverStroke: accent,
    coverText: text,
    coverMuted: mixHex(text, bg, 0.36),
    shadow: isDark
      ? '0 18px 45px -24px rgba(0, 0, 0, 0.68)'
      : '0 16px 40px -24px rgba(15, 23, 42, 0.18)',
  };
}

export function resolveThemePalette(
  themeId: ThemeId,
  customTheme: CustomThemeConfig,
): ThemePalette {
  if (themeId === 'custom') {
    return buildCustomPalette(customTheme);
  }
  return (
    PRESET_THEMES.find((preset) => preset.id === themeId)?.palette ??
    PRESET_THEMES[0].palette
  );
}

export function applyThemeToDocument(palette: ThemePalette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', palette.mode === 'dark');
  root.style.colorScheme = palette.mode;

  const vars: Record<string, string> = {
    '--sl-bg': palette.bg,
    '--sl-bg-accent': palette.bgAccent,
    '--sl-surface': palette.surface,
    '--sl-surface-elevated': palette.surfaceElevated,
    '--sl-surface-soft': palette.surfaceSoft,
    '--sl-border': palette.border,
    '--sl-border-strong': palette.borderStrong,
    '--sl-text': palette.text,
    '--sl-text-muted': palette.textMuted,
    '--sl-accent': palette.accent,
    '--sl-accent-hover': palette.accentHover,
    '--sl-accent-contrast': palette.accentContrast,
    '--sl-header-bg': palette.headerBg,
    '--sl-overlay-bg': palette.overlayBg,
    '--sl-cover-start': palette.coverStart,
    '--sl-cover-mid': palette.coverMid,
    '--sl-cover-end': palette.coverEnd,
    '--sl-cover-stroke': palette.coverStroke,
    '--sl-cover-text': palette.coverText,
    '--sl-cover-muted': palette.coverMuted,
    '--sl-shadow': palette.shadow,
    '--sl-input-bg':
      palette.mode === 'dark' ? 'rgba(6, 14, 26, 0.56)' : 'rgba(255, 255, 255, 0.92)',
    '--sl-subtle-tint':
      palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.045)',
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
    if (raw) {
      const parsed = JSON.parse(raw) as ThemePalette;
      if (parsed && parsed.bg && parsed.text) {
        applyThemeToDocument(parsed);
        return;
      }
    }
  } catch {
    // fallback to default
  }
  applyThemeToDocument(PRESET_THEMES[0].palette);
}
