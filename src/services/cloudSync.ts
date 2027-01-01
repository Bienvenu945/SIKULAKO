import type {SupabaseClient} from '@supabase/supabase-js';
import type {AppSettings, EventRecord, MemoryItem, WishItem} from '../types/siku';
import type {MigrationMeta} from '../types/sync';
import {saveMigrationMeta} from './storage';
import {filterEligibleForMigration} from './syncQueue';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BATCH_SIZE = 20;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

/**
 * Produces a stable, deterministic UUID for legacy non-UUID local IDs so repeated
 * migrations are strictly idempotent and never create duplicate cloud records.
 */
export async function deterministicUuidFromLocalId(
  namespace: string,
  localId: string,
): Promise<string> {
  if (isValidUuid(localId)) {
    return localId.toLowerCase();
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(`siku-lako:${namespace}:${localId}`);
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(hashBuffer).slice(0, 16);
  // RFC 4122 version 5 / variant 10 bits
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function parseImageDataUrl(dataUrl: string): {mime: string; ext: string; bytes: Uint8Array} | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const mime = match[1];
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return {mime, ext, bytes};
}

export interface MigrationReport {
  uploadedEvents: number;
  uploadedMemories: number;
  uploadedWishes: number;
  skippedDemoCount: number;
  skippedMediaCount: number;
  failedCount: number;
  completedAt: string;
}

/**
 * Idempotent, non-destructive guest-to-account migration:
 * - Excludes ALL Demo Mode records strictly via filterEligibleForMigration()
 * - Derives ownership strictly from the authenticated session userId
 * - Preserves 100% of local IndexedDB data intact
 */
export async function migrateGuestDataToCloud(
  client: SupabaseClient,
  userId: string,
  localData: {
    settings: AppSettings;
    events: EventRecord[];
    memories: MemoryItem[];
    wishes: WishItem[];
  },
  onProgress?: (transferred: number, total: number) => void,
): Promise<MigrationReport> {
  const eligibleEvents = filterEligibleForMigration(localData.events);
  const eligibleMemories = filterEligibleForMigration(localData.memories);
  const eligibleWishes = filterEligibleForMigration(localData.wishes);

  const skippedDemoCount =
    localData.events.length -
    eligibleEvents.length +
    (localData.memories.length - eligibleMemories.length) +
    (localData.wishes.length - eligibleWishes.length);

  const total = eligibleEvents.length + eligibleMemories.length + eligibleWishes.length + 2;
  let transferred = 0;
  let failedCount = 0;
  let skippedMediaCount = 0;

  const persistMeta = async (state: MigrationMeta['state'], lastBatch: number, err: string | null) => {
    try {
      await saveMigrationMeta({
        key: 'guest_to_account',
        accountId: userId,
        state,
        totalItems: total,
        transferredItems: transferred,
        lastCompletedBatch: lastBatch,
        updatedAt: new Date().toISOString(),
        lastError: err,
      });
    } catch {
      // ignore IndexedDB metadata write error outside browser test contexts
    }
  };

  await persistMeta('in_progress', 0, null);

  // 1. Upsert authenticated user profile
  const profileRes = await client.from('profiles').upsert(
    {
      id: userId,
      display_name: (localData.settings.owner.displayName || '').slice(0, 120),
      city: (localData.settings.owner.city || '').slice(0, 120),
      language: localData.settings.language,
      onboarding_completed: localData.settings.onboardingCompleted,
    },
    {onConflict: 'id'},
  );
  if (profileRes.error) {
    await persistMeta('failed', 0, profileRes.error.message);
    throw new Error(profileRes.error.message);
  }
  transferred += 1;
  onProgress?.(transferred, total);

  // 2. Upsert theme preferences
  const themeRes = await client.from('theme_preferences').upsert(
    {
      user_id: userId,
      theme_id: localData.settings.themeId,
      custom_bg: localData.settings.customTheme.bg,
      custom_surface: localData.settings.customTheme.surface,
      custom_text: localData.settings.customTheme.text,
      custom_accent: localData.settings.customTheme.accent,
      version: 1,
    },
    {onConflict: 'user_id'},
  );
  if (themeRes.error) {
    failedCount += 1;
  }
  transferred += 1;
  onProgress?.(transferred, total);

  // 3. Upsert events in idempotent batches using deterministic UUIDs
  const eventIdMap = new Map<string, string>();
  let uploadedEvents = 0;

  for (let i = 0; i < eligibleEvents.length; i += BATCH_SIZE) {
    const slice = eligibleEvents.slice(i, i + BATCH_SIZE);
    const rows = await Promise.all(
      slice.map(async (ev) => {
        const cloudId = await deterministicUuidFromLocalId('event', ev.id);
        eventIdMap.set(ev.id, cloudId);
        return {
          id: cloudId,
          user_id: userId,
          slug: (ev.slug || cloudId.slice(0, 12)).slice(0, 120),
          first_name: ev.firstName ? ev.firstName.slice(0, 80) : null,
          last_name: ev.lastName ? ev.lastName.slice(0, 80) : null,
          full_name: (ev.fullName || 'Anniversaire').slice(0, 120),
          event_title: (ev.eventTitle || 'Anniversaire').slice(0, 120),
          event_month: Math.max(1, Math.min(12, ev.eventMonth)),
          event_day: Math.max(1, Math.min(31, ev.eventDay)),
          birth_year: ev.birthYear,
          personal_message: (ev.personalMessage || '').slice(0, 1000),
          language: ev.language,
          timezone: (ev.timezone || 'UTC').slice(0, 80),
          cover_mode: ev.coverMode,
          reminder_enabled: ev.reminders.enabled,
          reminder_days_7: ev.reminders.days7,
          reminder_days_3: ev.reminders.days3,
          reminder_days_1: ev.reminders.days1,
          reminder_day_of: ev.reminders.dayOf,
          version: Math.max(1, ev.version ?? 1),
          deleted_at: ev.deletedAt ?? null,
        };
      }),
    );

    const {error} = await client.from('events').upsert(rows, {onConflict: 'id'});
    if (error) {
      failedCount += rows.length;
    } else {
      uploadedEvents += rows.length;
    }
    transferred += rows.length;
    onProgress?.(transferred, total);
    await persistMeta('in_progress', Math.floor(i / BATCH_SIZE) + 1, error?.message ?? null);
  }

  // 4. Upload eligible memory images to private Storage bucket & upsert metadata rows
  let uploadedMemories = 0;
  for (const mem of eligibleMemories) {
    const cloudEventId = eventIdMap.get(mem.eventId);
    if (!cloudEventId) {
      skippedMediaCount += 1;
      transferred += 1;
      onProgress?.(transferred, total);
      continue;
    }

    const cloudMemId = await deterministicUuidFromLocalId('memory', mem.id);
    const parsedImg = parseImageDataUrl(mem.dataUrl);
    if (!parsedImg || parsedImg.bytes.byteLength > 15 * 1024 * 1024) {
      skippedMediaCount += 1;
      transferred += 1;
      onProgress?.(transferred, total);
      continue;
    }

    const storagePath = `${userId}/memories/${cloudMemId}.${parsedImg.ext}`;
    const uploadRes = await client.storage.from('user-media').upload(storagePath, parsedImg.bytes, {
      contentType: parsedImg.mime,
      upsert: true,
    });
    if (uploadRes.error) {
      failedCount += 1;
      transferred += 1;
      onProgress?.(transferred, total);
      continue;
    }

    const rowRes = await client.from('memories').upsert(
      {
        id: cloudMemId,
        user_id: userId,
        event_id: cloudEventId,
        title: (mem.title || '').slice(0, 120),
        description: (mem.description || '').slice(0, 1000),
        memory_date: /^\d{4}-\d{2}-\d{2}$/.test(mem.date)
          ? mem.date
          : new Date().toISOString().slice(0, 10),
        category: mem.category,
        sort_order: Math.max(0, Math.trunc(mem.order)),
        media_path: storagePath,
        mime_type: parsedImg.mime,
        file_size_bytes: parsedImg.bytes.byteLength,
        width: Math.max(0, Math.trunc(mem.width)),
        height: Math.max(0, Math.trunc(mem.height)),
        allow_share: mem.allowShare,
        allow_download: mem.allowDownload,
        version: Math.max(1, mem.version ?? 1),
        deleted_at: mem.deletedAt ?? null,
      },
      {onConflict: 'id'},
    );
    if (rowRes.error) {
      failedCount += 1;
    } else {
      uploadedMemories += 1;
    }
    transferred += 1;
    onProgress?.(transferred, total);
  }

  // 5. Upsert eligible wishes in batches
  let uploadedWishes = 0;
  for (let i = 0; i < eligibleWishes.length; i += BATCH_SIZE) {
    const slice = eligibleWishes.slice(i, i + BATCH_SIZE);
    const rows: Array<Record<string, unknown>> = [];
    for (const wish of slice) {
      const cloudEventId = eventIdMap.get(wish.eventId);
      if (!cloudEventId) continue;
      const cloudWishId = await deterministicUuidFromLocalId('wish', wish.id);
      rows.push({
        id: cloudWishId,
        user_id: userId,
        event_id: cloudEventId,
        author_name: (wish.authorName || 'Proche').slice(0, 80),
        relationship: wish.relationship ? wish.relationship.slice(0, 80) : null,
        message: (wish.message || '').slice(0, 1000),
        visible: wish.visible,
        version: Math.max(1, wish.version ?? 1),
        deleted_at: wish.deletedAt ?? null,
      });
    }
    if (rows.length > 0) {
      const {error} = await client.from('wishes').upsert(rows, {onConflict: 'id'});
      if (error) {
        failedCount += rows.length;
      } else {
        uploadedWishes += rows.length;
      }
    }
    transferred += slice.length;
    onProgress?.(transferred, total);
  }

  const completedAt = new Date().toISOString();
  await client.from('sync_metadata').upsert(
    {
      user_id: userId,
      last_sync_at: completedAt,
      schema_version: 3,
      migration_key: `mig-${completedAt.slice(0, 10)}`,
    },
    {onConflict: 'user_id'},
  );

  await persistMeta(failedCount > 0 ? 'paused' : 'completed', 1, failedCount > 0 ? `${failedCount} item(s) pending retry` : null);

  return {
    uploadedEvents,
    uploadedMemories,
    uploadedWishes,
    skippedDemoCount,
    skippedMediaCount,
    failedCount,
    completedAt,
  };
}
