import type {
  AppSettings,
  BackupPayload,
  EventRecord,
  MemoryItem,
} from '../types/siku';
import {DEFAULT_CUSTOM_THEME} from '../theme/themes';
import {generateSecureToken} from '../utils/dateCountdown';
import {createDemoArtworkDataUrl} from '../utils/imageProcessor';

const DB_NAME = 'siku_lako_db';
const DB_VERSION = 1;

const STORE_EVENTS = 'events';
const STORE_MEMORIES = 'memories';
const STORE_SETTINGS = 'settings';

const SETTINGS_KEY = 'app_settings';

export const DEMO_EVENT_ID = 'demo-bienvenu-kalenga';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_EVENTS)) {
        db.createObjectStore(STORE_EVENTS, {keyPath: 'id'});
      }
      if (!db.objectStoreNames.contains(STORE_MEMORIES)) {
        const memStore = db.createObjectStore(STORE_MEMORIES, {keyPath: 'id'});
        memStore.createIndex('by_event', 'eventId', {unique: false});
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, {keyPath: 'key'});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('INDEXEDDB_OPEN_FAILED'));
  });
}

function idbGetAll<T>(storeName: string): Promise<T[]> {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as T[]);
        req.onerror = () => reject(req.error);
      }),
  );
}

function idbPut<T>(storeName: string, value: T): Promise<void> {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(value);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      }),
  );
}

function idbDelete(storeName: string, key: string): Promise<void> {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      }),
  );
}

function idbGet<T>(storeName: string, key: string): Promise<T | undefined> {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => resolve(req.result as T | undefined);
        req.onerror = () => reject(req.error);
      }),
  );
}

function idbClear(storeName: string): Promise<void> {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      }),
  );
}

export function buildDemoEvent(): EventRecord {
  const nowIso = new Date().toISOString();
  return {
    id: DEMO_EVENT_ID,
    slug: 'bienvenu-kalenga',
    fullName: 'Bienvenu KALENGA KAMOY',
    eventTitle: 'Anniversaire',
    eventMonth: 1,
    eventDay: 4,
    birthYear: null,
    personalMessage:
      'Chaque nouvelle année est une page lumineuse à écrire avec gratitude, courage et ceux que l’on aime. Merci de faire partie de ce moment.',
    language: 'fr',
    timezone: 'Africa/Lubumbashi',
    coverMode: 'official',
    share: {
      enabled: true,
      token: 'SL2027demoKlwz',
      viewOnly: true,
      allowDownload: false,
      revokedTokens: [],
      updatedAt: nowIso,
    },
    reminders: {
      enabled: true,
      days7: true,
      days3: true,
      days1: true,
      dayOf: true,
    },
    isDemo: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function buildDemoMemories(eventId: string): MemoryItem[] {
  const nowIso = new Date().toISOString();
  const items: Array<{
    id: string;
    variant: 'orbit' | 'horizon' | 'monogram';
    title: string;
    subtitle: string;
    description: string;
    date: string;
    category: MemoryItem['category'];
  }> = [
    {
      id: `${eventId}-mem-1`,
      variant: 'orbit',
      title: 'Édition Officielle',
      subtitle: 'Visuel de démonstration',
      description:
        'Carte graphique officielle SIKU LAKO. Remplacez-la ou ajoutez vos propres photographies personnelles depuis votre appareil.',
      date: '2027-01-04',
      category: 'celebration',
    },
    {
      id: `${eventId}-mem-2`,
      variant: 'horizon',
      title: 'Nouveau Chapitre',
      subtitle: 'Kolwezi · Exemple',
      description:
        'Illustration de démonstration clairement identifiée. Aucune photographie personnelle n’est publiée sans votre autorisation.',
      date: '2026-01-04',
      category: 'milestone',
    },
    {
      id: `${eventId}-mem-3`,
      variant: 'monogram',
      title: 'Instants Précieux',
      subtitle: 'Modèle de galerie',
      description:
        'Aperçu de la mise en page plein écran et du diaporama. Importez plusieurs photos JPG, PNG ou WebP pour enrichir cet espace.',
      date: '2025-01-04',
      category: 'friends',
    },
  ];

  return items.map((item, idx) => {
    const art = createDemoArtworkDataUrl(item.variant, item.title, item.subtitle);
    return {
      id: item.id,
      eventId,
      title: item.title,
      description: item.description,
      date: item.date,
      category: item.category,
      order: idx,
      mimeType: 'image/svg+xml',
      fileSizeBytes: art.length,
      width: 960,
      height: 680,
      dataUrl: art,
      thumbnailUrl: art,
      allowShare: true,
      allowDownload: false,
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  });
}

export function buildDefaultSettings(): AppSettings {
  return {
    activeEventId: DEMO_EVENT_ID,
    language: 'fr',
    themeId: 'midnight-titanium',
    customTheme: {...DEFAULT_CUSTOM_THEME},
    onboardingCompleted: false,
    owner: {
      displayName: 'Espace de démonstration',
      email: '',
      city: 'Kolwezi',
      createdAt: new Date().toISOString(),
    },
  };
}

function normalizeSettings(raw: Partial<AppSettings> | undefined, fallbackEventId: string): AppSettings {
  const base = buildDefaultSettings();
  if (!raw) {
    return {...base, activeEventId: fallbackEventId};
  }
  return {
    ...base,
    ...raw,
    activeEventId: raw.activeEventId || fallbackEventId,
    language: raw.language || base.language,
    themeId: raw.themeId || base.themeId,
    customTheme: raw.customTheme ? {...DEFAULT_CUSTOM_THEME, ...raw.customTheme} : base.customTheme,
    onboardingCompleted: Boolean(raw.onboardingCompleted),
    owner: raw.owner ? {...base.owner, ...raw.owner} : base.owner,
  };
}

export async function initializeAndLoadAll(): Promise<{
  events: EventRecord[];
  memories: MemoryItem[];
  settings: AppSettings;
}> {
  let events = await idbGetAll<EventRecord>(STORE_EVENTS);
  let memories = await idbGetAll<MemoryItem>(STORE_MEMORIES);
  const storedSettings = await idbGet<{key: string; value: Partial<AppSettings>}>(
    STORE_SETTINGS,
    SETTINGS_KEY,
  );

  if (events.length === 0) {
    const demoEvent = buildDemoEvent();
    const demoMemories = buildDemoMemories(demoEvent.id);
    await idbPut(STORE_EVENTS, demoEvent);
    for (const mem of demoMemories) {
      await idbPut(STORE_MEMORIES, mem);
    }
    events = [demoEvent];
    memories = demoMemories;
  }

  let settings = normalizeSettings(storedSettings?.value, events[0].id);
  if (!events.some((e) => e.id === settings.activeEventId)) {
    settings = {...settings, activeEventId: events[0].id};
  }
  await saveSettings(settings);

  memories.sort((a, b) => a.order - b.order);
  return {events, memories, settings};
}

export async function saveEvent(event: EventRecord): Promise<void> {
  await idbPut(STORE_EVENTS, event);
}

export async function deleteEventAndMemories(eventId: string): Promise<void> {
  const allMem = await idbGetAll<MemoryItem>(STORE_MEMORIES);
  for (const m of allMem) {
    if (m.eventId === eventId) {
      await idbDelete(STORE_MEMORIES, m.id);
    }
  }
  await idbDelete(STORE_EVENTS, eventId);
}

export async function saveMemory(memory: MemoryItem): Promise<void> {
  await idbPut(STORE_MEMORIES, memory);
}

export async function saveMemoriesBatch(items: MemoryItem[]): Promise<void> {
  for (const m of items) {
    await idbPut(STORE_MEMORIES, m);
  }
}

export async function deleteMemory(memoryId: string): Promise<void> {
  await idbDelete(STORE_MEMORIES, memoryId);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await idbPut(STORE_SETTINGS, {key: SETTINGS_KEY, value: settings});
}

export async function resetDemoData(): Promise<{
  events: EventRecord[];
  memories: MemoryItem[];
  settings: AppSettings;
}> {
  const demoEvent = buildDemoEvent();
  demoEvent.share.token = generateSecureToken(16);
  const demoMemories = buildDemoMemories(demoEvent.id);
  const settings = buildDefaultSettings();

  await idbClear(STORE_EVENTS);
  await idbClear(STORE_MEMORIES);
  await idbPut(STORE_EVENTS, demoEvent);
  for (const m of demoMemories) {
    await idbPut(STORE_MEMORIES, m);
  }
  await saveSettings(settings);
  return {events: [demoEvent], memories: demoMemories, settings};
}

export async function exportFullBackup(): Promise<BackupPayload> {
  const [events, memories, stored] = await Promise.all([
    idbGetAll<EventRecord>(STORE_EVENTS),
    idbGetAll<MemoryItem>(STORE_MEMORIES),
    idbGet<{key: string; value: AppSettings}>(STORE_SETTINGS, SETTINGS_KEY),
  ]);
  return {
    app: 'SIKU_LAKO',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    settings: stored?.value ?? buildDefaultSettings(),
    events,
    memories,
  };
}

export async function importFullBackup(payload: BackupPayload): Promise<{
  events: EventRecord[];
  memories: MemoryItem[];
  settings: AppSettings;
}> {
  if (
    !payload ||
    payload.app !== 'SIKU_LAKO' ||
    !Array.isArray(payload.events) ||
    !Array.isArray(payload.memories) ||
    payload.events.length === 0
  ) {
    throw new Error('INVALID_BACKUP');
  }
  await idbClear(STORE_EVENTS);
  await idbClear(STORE_MEMORIES);
  for (const ev of payload.events) {
    await idbPut(STORE_EVENTS, ev);
  }
  for (const mem of payload.memories) {
    await idbPut(STORE_MEMORIES, mem);
  }
  const safeSettings: AppSettings = payload.settings ?? buildDefaultSettings();
  if (!payload.events.some((e) => e.id === safeSettings.activeEventId)) {
    safeSettings.activeEventId = payload.events[0].id;
  }
  await saveSettings(safeSettings);
  return {
    events: payload.events,
    memories: payload.memories.sort((a, b) => a.order - b.order),
    settings: safeSettings,
  };
}

export async function estimateStorageUsage(): Promise<{
  usageBytes: number;
  quotaBytes: number | null;
}> {
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      return {
        usageBytes: est.usage ?? 0,
        quotaBytes: est.quota ?? null,
      };
    } catch {
      // ignore
    }
  }
  const mems = await idbGetAll<MemoryItem>(STORE_MEMORIES);
  const sum = mems.reduce((acc, m) => acc + (m.fileSizeBytes || 0), 0);
  return {usageBytes: sum, quotaBytes: null};
}
