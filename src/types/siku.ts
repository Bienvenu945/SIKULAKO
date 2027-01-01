export type Language = 'fr' | 'en' | 'sw';

export type ThemeMode = 'dark' | 'light';

export type PresetThemeId =
  | 'midnight-titanium'
  | 'ivory-light'
  | 'arctic-silver'
  | 'obsidian-champagne'
  | 'mineral-sage'
  | 'slate-cobalt';

export type ThemeId = PresetThemeId | 'custom';

export interface CustomThemeConfig {
  mode: ThemeMode;
  bg: string;
  surface: string;
  text: string;
  accent: string;
}

export interface ThemePalette {
  id: ThemeId;
  mode: ThemeMode;
  bg: string;
  bgAccent: string;
  surface: string;
  surfaceElevated: string;
  surfaceSoft: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentContrast: string;
  headerBg: string;
  overlayBg: string;
  coverStart: string;
  coverMid: string;
  coverEnd: string;
  coverStroke: string;
  coverText: string;
  coverMuted: string;
  shadow: string;
}

export type MemoryCategory =
  | 'celebration'
  | 'family'
  | 'friends'
  | 'milestone'
  | 'travel'
  | 'other';

export interface ShareSettings {
  enabled: boolean;
  token: string;
  viewOnly: boolean;
  allowDownload: boolean;
  revokedTokens: string[];
  updatedAt: string;
}

export interface ReminderSettings {
  enabled: boolean;
  days7: boolean;
  days3: boolean;
  days1: boolean;
  dayOf: boolean;
  lastNotifiedKey?: string;
}

export interface EventRecord {
  id: string;
  slug: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  eventTitle: string;
  eventMonth: number; // 1..12
  eventDay: number; // 1..31
  birthYear: number | null;
  personalMessage: string;
  language: Language;
  timezone: string;
  profilePhotoDataUrl?: string;
  coverMode: 'official' | 'custom';
  customCoverDataUrl?: string;
  share: ShareSettings;
  reminders: ReminderSettings;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryItem {
  id: string;
  eventId: string;
  title: string;
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  category: MemoryCategory;
  order: number;
  mimeType: string;
  fileSizeBytes: number;
  width: number;
  height: number;
  dataUrl: string;
  thumbnailUrl: string;
  allowShare: boolean;
  allowDownload: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OwnerProfile {
  displayName: string;
  email: string;
  city: string;
  createdAt: string;
}

export interface AppSettings {
  activeEventId: string;
  language: Language;
  themeId: ThemeId;
  customTheme: CustomThemeConfig;
  onboardingCompleted: boolean;
  owner: OwnerProfile;
}

export interface CountdownResult {
  isBirthdayToday: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  targetDateISO: string;
  targetYear: number;
  turningAge: number | null;
  totalMsRemaining: number;
  isLeapDayAdjusted: boolean;
}

export interface BackupPayload {
  app: 'SIKU_LAKO';
  schemaVersion: number;
  exportedAt: string;
  settings: AppSettings;
  events: EventRecord[];
  memories: MemoryItem[];
}

export type AppView =
  | 'home'
  | 'countdown'
  | 'memories'
  | 'share'
  | 'themes'
  | 'settings'
  | 'about'
  | 'create'
  | 'account'
  | 'notifications'
  | 'onboarding';
