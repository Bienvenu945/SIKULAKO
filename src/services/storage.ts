import type {
  AppSettings,
  BackupPayload,
  EventRecord,
  MemoryItem,
  WishItem,
} from '../types/siku';
import type {MigrationMeta, SyncOperation} from '../types/sync';
import {DEFAULT_CUSTOM_THEME, PRESET_THEMES} from '../theme/themes';
import {generateSecureToken} from '../utils/dateCountdown';
import {validateBackupPayload} from '../utils/security';
import {bumpEntityVersion, filterEligibleForMigration} from './syncQueue';

const DB_NAME = 'siku_lako_db';
const DB_VERSION = 3;

const STORE_EVENTS = 'events';
const STORE_MEMORIES = 'memories';
const STORE_WISHES = 'wishes';
const STORE_SETTINGS = 'settings';
const STORE_SYNC_QUEUE = 'sync_queue';
const STORE_MIGRATION_META = 'migration_meta';

const SETTINGS_KEY = 'app_settings';

export const DEMO_EVENT_ID = 'demo-amara-mwamba';

const DEMO_AVATAR_URL = '/src/assets/images/amara_avatar_1798827089545.jpg';
const DEMO_DINNER_URL = '/src/assets/images/amara_memory_dinner_1798827091727.jpg';
const DEMO_HORIZON_URL = '/src/assets/images/amara_memory_horizon_1798827092065.jpg';
const DEMO_BOUQUET_URL = '/src/assets/images/amara_memory_bouquet_1798827091612.jpg';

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
      if (!db.objectStoreNames.contains(STORE_WISHES)) {
        const wishStore = db.createObjectStore(STORE_WISHES, {keyPath: 'id'});
        wishStore.createIndex('by_event', 'eventId', {unique: false});
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, {keyPath: 'key'});
      }
      // v3 non-destructive migration: add local-first sync queue & migration tracking stores
      if (!db.objectStoreNames.contains(STORE_SYNC_QUEUE)) {
        const queueStore = db.createObjectStore(STORE_SYNC_QUEUE, {keyPath: 'operationId'});
        queueStore.createIndex('by_status', 'status', {unique: false});
        queueStore.createIndex('by_entity', ['entityType', 'entityId'], {unique: false});
      }
      if (!db.objectStoreNames.contains(STORE_MIGRATION_META)) {
        db.createObjectStore(STORE_MIGRATION_META, {keyPath: 'key'});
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
    slug: 'amara-mwamba',
    firstName: 'Amara',
    lastName: 'Mwamba',
    fullName: 'Amara Mwamba',
    eventTitle: 'Anniversaire',
    eventMonth: 8,
    eventDay: 18,
    birthYear: 1996,
    personalMessage:
      'Chaque 18 août est une pause précieuse pour célébrer la santé, la paix et les rencontres qui donnent du sens à l’année.',
    language: 'fr',
    timezone: 'Africa/Lubumbashi',
    profilePhotoDataUrl: DEMO_AVATAR_URL,
    coverMode: 'custom',
    customCoverDataUrl: DEMO_HORIZON_URL,
    share: {
      enabled: true,
      token: 'SLdemoAmara818',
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
    url: string;
    title: string;
    description: string;
    date: string;
    category: MemoryItem['category'];
  }> = [
    {
      id: `${eventId}-mem-1`,
      url: DEMO_DINNER_URL,
      title: 'Dîner sous les lanternes',
      description:
        'Une soirée calme autour d’une table éclairée aux bougies, entre rires simples et conversations tardives.',
      date: '2026-08-18',
      category: 'celebration',
    },
    {
      id: `${eventId}-mem-2`,
      url: DEMO_HORIZON_URL,
      title: 'Horizon calme',
      description:
        'Fin de journée face au lac, le ciel teinté de bleu nuit et d’argent avant une nouvelle année.',
      date: '2025-08-18',
      category: 'travel',
    },
    {
      id: `${eventId}-mem-3`,
      url: DEMO_BOUQUET_URL,
      title: 'Matin d’août',
      description:
        'Fleurs blanches dans le verre fumé pour marquer le début d’un nouveau chapitre avec gratitude.',
      date: '2024-08-18',
      category: 'milestone',
    },
  ];

  return items.map((item, idx) => ({
    id: item.id,
    eventId,
    title: item.title,
    description: item.description,
    date: item.date,
    category: item.category,
    order: idx,
    mimeType: 'image/jpeg',
    fileSizeBytes: 0,
    width: 1200,
    height: 900,
    dataUrl: item.url,
    thumbnailUrl: item.url,
    allowShare: true,
    allowDownload: false,
    isDemo: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));
}

export function buildDemoWishes(eventId: string): WishItem[] {
  const now = Date.now();
  return [
    {
      id: `${eventId}-wish-1`,
      eventId,
      authorName: 'Nadia K.',
      relationship: 'Famille · Exemple',
      message:
        'Que ce 18 août ouvre une année lumineuse, sereine et pleine de beaux projets accomplis.',
      visible: true,
      isDemo: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: `${eventId}-wish-2`,
      eventId,
      authorName: 'David L.',
      relationship: 'Ami · Exemple',
      message:
        'Très bel anniversaire Amara ! Merci pour ton calme, ton écoute et ton énergie positive.',
      visible: true,
      isDemo: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 20).toISOString(),
    },
    {
      id: `${eventId}-wish-3`,
      eventId,
      authorName: 'Keren B.',
      relationship: 'Collègue · Exemple',
      message:
        'Pleins succès pour cette nouvelle année et encore beaucoup de moments mémorables autour de toi.',
      visible: true,
      isDemo: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
    },
  ];
}

export function buildDefaultSettings(): AppSettings {
  return {
    activeEventId: DEMO_EVENT_ID,
    language: 'fr',
    themeId: 'midnight-titanium',
    customTheme: {...DEFAULT_CUSTOM_THEME},
    onboardingCompleted: false,
    owner: {
      displayName: 'Espace personnel',
      email: '',
      city: '',
      createdAt: new Date().toISOString(),
    },
  };
}

function normalizeSettings(raw: Partial<AppSettings> | undefined, fallbackEventId: string): AppSettings {
  const base = buildDefaultSettings();
  if (!raw) {
    return {...base, activeEventId: fallbackEventId};
  }
  const validPresetIds = new Set<string>(PRESET_THEMES.map((p) => p.id));
  const rawThemeId = raw.themeId;
  const safeThemeId =
    rawThemeId === 'custom' || (rawThemeId && validPresetIds.has(rawThemeId))
      ? rawThemeId
      : 'midnight-titanium';

  const safeCustomTheme =
    raw.customTheme && raw.customTheme.mode === 'dark'
      ? {...DEFAULT_CUSTOM_THEME, ...raw.customTheme, mode: 'dark' as const}
      : {...DEFAULT_CUSTOM_THEME};

  return {
    ...base,
    ...raw,
    activeEventId: raw.activeEventId || fallbackEventId,
    language: raw.language || base.language,
    themeId: safeThemeId,
    customTheme: safeCustomTheme,
    onboardingCompleted: Boolean(raw.onboardingCompleted),
    owner: raw.owner ? {...base.owner, ...raw.owner} : base.owner,
  };
}

export async function initializeAndLoadAll(): Promise<{
  events: EventRecord[];
  memories: MemoryItem[];
  wishes: WishItem[];
  settings: AppSettings;
}> {
  let events = await idbGetAll<EventRecord>(STORE_EVENTS);
  let memories = await idbGetAll<MemoryItem>(STORE_MEMORIES);
  let wishes = await idbGetAll<WishItem>(STORE_WISHES);
  const storedSettings = await idbGet<{key: string; value: Partial<AppSettings>}>(
    STORE_SETTINGS,
    SETTINGS_KEY,
  );

  if (events.length === 0) {
    const demoEvent = buildDemoEvent();
    const demoMemories = buildDemoMemories(demoEvent.id);
    const demoWishes = buildDemoWishes(demoEvent.id);
    await idbPut(STORE_EVENTS, demoEvent);
    for (const mem of demoMemories) {
      await idbPut(STORE_MEMORIES, mem);
    }
    for (const wish of demoWishes) {
      await idbPut(STORE_WISHES, wish);
    }
    events = [demoEvent];
    memories = demoMemories;
    wishes = demoWishes;
  }

  let settings = normalizeSettings(storedSettings?.value, events[0].id);
  if (!events.some((e) => e.id === settings.activeEventId)) {
    settings = {...settings, activeEventId: events[0].id};
  }
  await saveSettings(settings);

  memories.sort((a, b) => a.order - b.order);
  wishes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {events, memories, wishes, settings};
}

export async function saveEvent(event: EventRecord): Promise<void> {
  const versioned: EventRecord = {
    ...event,
    version: bumpEntityVersion(event.version),
    updatedAt: new Date().toISOString(),
  };
  await idbPut(STORE_EVENTS, versioned);
}

export async function getEventById(eventId: string): Promise<EventRecord | undefined> {
  return idbGet<EventRecord>(STORE_EVENTS, eventId);
}

export async function listEvents(): Promise<EventRecord[]> {
  return idbGetAll<EventRecord>(STORE_EVENTS);
}

export async function deleteEventAndMemories(eventId: string): Promise<void> {
  const [allMem, allWishes] = await Promise.all([
    idbGetAll<MemoryItem>(STORE_MEMORIES),
    idbGetAll<WishItem>(STORE_WISHES),
  ]);
  for (const m of allMem) {
    if (m.eventId === eventId) {
      await idbDelete(STORE_MEMORIES, m.id);
    }
  }
  for (const w of allWishes) {
    if (w.eventId === eventId) {
      await idbDelete(STORE_WISHES, w.id);
    }
  }
  await idbDelete(STORE_EVENTS, eventId);
}

export async function saveMemory(memory: MemoryItem): Promise<void> {
  const versioned: MemoryItem = {
    ...memory,
    version: bumpEntityVersion(memory.version),
    updatedAt: new Date().toISOString(),
  };
  await idbPut(STORE_MEMORIES, versioned);
}

export async function saveMemoriesBatch(items: MemoryItem[]): Promise<void> {
  const nowIso = new Date().toISOString();
  for (const m of items) {
    await idbPut(STORE_MEMORIES, {
      ...m,
      version: bumpEntityVersion(m.version),
      updatedAt: nowIso,
    });
  }
}

export async function listMemories(): Promise<MemoryItem[]> {
  const all = await idbGetAll<MemoryItem>(STORE_MEMORIES);
  return all.sort((a, b) => a.order - b.order);
}

export async function deleteMemory(memoryId: string): Promise<void> {
  await idbDelete(STORE_MEMORIES, memoryId);
}

export async function saveWish(wish: WishItem): Promise<void> {
  const versioned: WishItem = {
    ...wish,
    version: bumpEntityVersion(wish.version),
  };
  await idbPut(STORE_WISHES, versioned);
}

export async function listWishes(): Promise<WishItem[]> {
  const all = await idbGetAll<WishItem>(STORE_WISHES);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteWish(wishId: string): Promise<void> {
  await idbDelete(STORE_WISHES, wishId);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await idbPut(STORE_SETTINGS, {key: SETTINGS_KEY, value: settings});
}

export async function getStoredSettings(): Promise<AppSettings | null> {
  const stored = await idbGet<{key: string; value: Partial<AppSettings>}>(
    STORE_SETTINGS,
    SETTINGS_KEY,
  );
  if (!stored?.value) return null;
  return normalizeSettings(stored.value, stored.value.activeEventId ?? DEMO_EVENT_ID);
}

// Local-first sync queue & migration metadata helpers (Demo Mode records always excluded)
export async function enqueueSyncOperation(op: SyncOperation): Promise<void> {
  await idbPut(STORE_SYNC_QUEUE, op);
}

export async function listSyncOperations(): Promise<SyncOperation[]> {
  const ops = await idbGetAll<SyncOperation>(STORE_SYNC_QUEUE);
  return ops.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function updateSyncOperation(op: SyncOperation): Promise<void> {
  await idbPut(STORE_SYNC_QUEUE, op);
}

export async function removeSyncOperation(operationId: string): Promise<void> {
  await idbDelete(STORE_SYNC_QUEUE, operationId);
}

export async function getMigrationMeta(key = 'guest_to_account'): Promise<MigrationMeta | undefined> {
  return idbGet<MigrationMeta>(STORE_MIGRATION_META, key);
}

export async function saveMigrationMeta(meta: MigrationMeta): Promise<void> {
  await idbPut(STORE_MIGRATION_META, meta);
}

export async function countSyncEligibleRecords(): Promise<{
  events: number;
  memories: number;
  wishes: number;
}> {
  const [events, memories, wishes] = await Promise.all([
    idbGetAll<EventRecord>(STORE_EVENTS),
    idbGetAll<MemoryItem>(STORE_MEMORIES),
    idbGetAll<WishItem>(STORE_WISHES),
  ]);
  return {
    events: filterEligibleForMigration(events).length,
    memories: filterEligibleForMigration(memories).length,
    wishes: filterEligibleForMigration(wishes).length,
  };
}

export async function resetDemoData(): Promise<{
  events: EventRecord[];
  memories: MemoryItem[];
  wishes: WishItem[];
  settings: AppSettings;
}> {
  const demoEvent = buildDemoEvent();
  demoEvent.share.token = generateSecureToken(16);
  const demoMemories = buildDemoMemories(demoEvent.id);
  const demoWishes = buildDemoWishes(demoEvent.id);
  const settings = buildDefaultSettings();

  await idbClear(STORE_EVENTS);
  await idbClear(STORE_MEMORIES);
  await idbClear(STORE_WISHES);
  await idbPut(STORE_EVENTS, demoEvent);
  for (const m of demoMemories) {
    await idbPut(STORE_MEMORIES, m);
  }
  for (const w of demoWishes) {
    await idbPut(STORE_WISHES, w);
  }
  await saveSettings(settings);
  return {events: [demoEvent], memories: demoMemories, wishes: demoWishes, settings};
}

export async function exportFullBackup(): Promise<BackupPayload> {
  const [events, memories, wishes, stored] = await Promise.all([
    idbGetAll<EventRecord>(STORE_EVENTS),
    idbGetAll<MemoryItem>(STORE_MEMORIES),
    idbGetAll<WishItem>(STORE_WISHES),
    idbGet<{key: string; value: AppSettings}>(STORE_SETTINGS, SETTINGS_KEY),
  ]);
  return {
    app: 'SIKU_LAKO',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    settings: stored?.value ?? buildDefaultSettings(),
    events,
    memories,
    wishes,
  };
}

export async function importFullBackup(payload: unknown): Promise<{
  events: EventRecord[];
  memories: MemoryItem[];
  wishes: WishItem[];
  settings: AppSettings;
}> {
  const validated = validateBackupPayload(payload);
  const safeWishes = validated.wishes ?? [];
  await idbClear(STORE_EVENTS);
  await idbClear(STORE_MEMORIES);
  await idbClear(STORE_WISHES);
  for (const ev of validated.events) {
    await idbPut(STORE_EVENTS, ev);
  }
  for (const mem of validated.memories) {
    await idbPut(STORE_MEMORIES, mem);
  }
  for (const w of safeWishes) {
    await idbPut(STORE_WISHES, w);
  }
  const safeSettings: AppSettings = normalizeSettings(validated.settings, validated.events[0].id);
  if (!validated.events.some((e) => e.id === safeSettings.activeEventId)) {
    safeSettings.activeEventId = validated.events[0].id;
  }
  await saveSettings(safeSettings);
  return {
    events: validated.events,
    memories: validated.memories.sort((a, b) => a.order - b.order),
    wishes: safeWishes.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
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
