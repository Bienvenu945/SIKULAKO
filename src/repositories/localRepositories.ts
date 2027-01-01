import {
  deleteEventAndMemories,
  deleteMemory,
  deleteWish,
  getEventById,
  getStoredSettings,
  listEvents,
  listMemories,
  listWishes,
  saveEvent,
  saveMemoriesBatch,
  saveMemory,
  saveSettings,
  saveWish,
} from '../services/storage';
import type {AppSettings, EventRecord, MemoryItem, WishItem} from '../types/siku';

/**
 * Repository abstractions decoupling UI features from IndexedDB and future Supabase Cloud Sync.
 * Local implementations always commit immediately to IndexedDB (offline-first).
 */
export interface EventRepository {
  list(): Promise<EventRecord[]>;
  getById(id: string): Promise<EventRecord | undefined>;
  save(event: EventRecord): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface MemoryRepository {
  list(eventId?: string): Promise<MemoryItem[]>;
  save(memory: MemoryItem): Promise<void>;
  saveBatch(items: MemoryItem[]): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface WishRepository {
  list(eventId?: string): Promise<WishItem[]>;
  save(wish: WishItem): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface SettingsRepository {
  get(): Promise<AppSettings | null>;
  save(settings: AppSettings): Promise<void>;
}

export const localEventRepository: EventRepository = {
  list: () => listEvents(),
  getById: (id) => getEventById(id),
  save: (event) => saveEvent(event),
  delete: (id) => deleteEventAndMemories(id),
};

export const localMemoryRepository: MemoryRepository = {
  async list(eventId) {
    const items = await listMemories();
    return eventId ? items.filter((m) => m.eventId === eventId) : items;
  },
  save: (memory) => saveMemory(memory),
  saveBatch: (items) => saveMemoriesBatch(items),
  delete: (id) => deleteMemory(id),
};

export const localWishRepository: WishRepository = {
  async list(eventId) {
    const items = await listWishes();
    return eventId ? items.filter((w) => w.eventId === eventId) : items;
  },
  save: (wish) => saveWish(wish),
  delete: (id) => deleteWish(id),
};

export const localSettingsRepository: SettingsRepository = {
  get: () => getStoredSettings(),
  save: (settings) => saveSettings(settings),
};
