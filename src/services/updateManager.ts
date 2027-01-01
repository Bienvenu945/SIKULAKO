import type {AppVersionInfo} from '../config/appVersion';
import {safeJsonParse, sanitizeText} from '../utils/security';

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'updating'
  | 'up-to-date'
  | 'offline'
  | 'error';

export type ServiceWorkerLifecycleState =
  | 'unsupported'
  | 'disabled-dev'
  | 'registering'
  | 'active'
  | 'waiting'
  | 'error';

export interface UpdateDiagnostics {
  status: UpdateStatus;
  swState: ServiceWorkerLifecycleState;
  currentVersion: string;
  currentBuildId: string;
  availableVersion: string | null;
  availableBuildId: string | null;
  lastCheckedAt: string | null;
  offlineReady: boolean;
  errorMessage: string | null;
  reloadBlockedByGuard: boolean;
}

export const UPDATE_CHANNEL_NAME = 'siku-lako-updates';
export const UPDATE_CHECK_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
export const UPDATE_CHECK_COOLDOWN_MS = 30 * 1000; // 30s throttle between foreground checks
export const CHUNK_RELOAD_STORAGE_KEY = 'siku_lako_chunk_reload_guard';
export const CHUNK_RELOAD_WINDOW_MS = 60 * 1000; // 60 seconds
export const CHUNK_RELOAD_MAX_ATTEMPTS = 2;

export interface ReloadGuardRecord {
  count: number;
  firstAt: number;
  lastAt: number;
}

/**
 * Pure validator for /version.json fetched from the server.
 */
export function parseRemoteVersionPayload(raw: unknown): AppVersionInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.app !== 'SIKU_LAKO') return null;
  const version = sanitizeText(r.version, 32);
  const buildId = sanitizeText(r.buildId, 64);
  if (!version || !buildId) return null;
  const builtAt =
    typeof r.builtAt === 'string' && !Number.isNaN(Date.parse(r.builtAt))
      ? new Date(Date.parse(r.builtAt)).toISOString()
      : new Date().toISOString();
  return {app: 'SIKU_LAKO', version, buildId, builtAt};
}

/**
 * Determines whether a remote build differs from the currently running build.
 */
export function isNewerBuildAvailable(
  current: Pick<AppVersionInfo, 'version' | 'buildId'>,
  remote: Pick<AppVersionInfo, 'version' | 'buildId'> | null,
): boolean {
  if (!remote) return false;
  if (current.buildId === 'dev') return false;
  return remote.buildId !== current.buildId || remote.version !== current.version;
}

/**
 * Pure throttle decision helper for foreground / periodic update checks.
 */
export function shouldCheckForUpdates(
  lastCheckMs: number | null,
  nowMs: number,
  isOnline: boolean,
  force = false,
): boolean {
  if (!isOnline) return false;
  if (force) return true;
  if (lastCheckMs === null) return true;
  return nowMs - lastCheckMs >= UPDATE_CHECK_COOLDOWN_MS;
}

/**
 * Recognizes Vite dynamic-import & asset preload errors caused by stale HTML referencing old hashed chunks.
 */
export function isChunkLoadError(error: unknown): boolean {
  const message =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === 'object' && error && 'message' in error
          ? String((error as {message: unknown}).message)
          : '';
  if (!message) return false;
  return /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk [\w-]+ failed|Unable to preload CSS|error loading dynamically imported module/i.test(
    message,
  );
}

/**
 * Loop-proof reload guard backed by sessionStorage (or any compatible storage in tests).
 * Allows at most CHUNK_RELOAD_MAX_ATTEMPTS reloads within CHUNK_RELOAD_WINDOW_MS.
 */
export function evaluateChunkReloadGuard(
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null,
  nowMs = Date.now(),
): {shouldReload: boolean; nextRecord: ReloadGuardRecord} {
  let prev: ReloadGuardRecord | null = null;
  if (storage) {
    try {
      const raw = storage.getItem(CHUNK_RELOAD_STORAGE_KEY);
      if (raw) {
        const parsed = safeJsonParse(raw, 512) as Partial<ReloadGuardRecord>;
        if (
          typeof parsed.count === 'number' &&
          Number.isFinite(parsed.count) &&
          typeof parsed.firstAt === 'number' &&
          Number.isFinite(parsed.firstAt)
        ) {
          prev = {
            count: Math.max(0, Math.trunc(parsed.count)),
            firstAt: parsed.firstAt,
            lastAt: typeof parsed.lastAt === 'number' ? parsed.lastAt : parsed.firstAt,
          };
        }
      }
    } catch {
      prev = null;
    }
  }

  // Reset window once cooldown passes
  if (!prev || nowMs - prev.firstAt > CHUNK_RELOAD_WINDOW_MS) {
    const nextRecord: ReloadGuardRecord = {count: 1, firstAt: nowMs, lastAt: nowMs};
    try {
      storage?.setItem(CHUNK_RELOAD_STORAGE_KEY, JSON.stringify(nextRecord));
    } catch {
      // ignore storage errors
    }
    return {shouldReload: true, nextRecord};
  }

  if (prev.count >= CHUNK_RELOAD_MAX_ATTEMPTS) {
    return {shouldReload: false, nextRecord: prev};
  }

  const nextRecord: ReloadGuardRecord = {
    count: prev.count + 1,
    firstAt: prev.firstAt,
    lastAt: nowMs,
  };
  try {
    storage?.setItem(CHUNK_RELOAD_STORAGE_KEY, JSON.stringify(nextRecord));
  } catch {
    // ignore storage errors
  }
  return {shouldReload: true, nextRecord};
}

export function clearChunkReloadGuard(
  storage: Pick<Storage, 'removeItem'> | null,
): void {
  try {
    storage?.removeItem(CHUNK_RELOAD_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Fetches fresh /version.json bypassing browser and service worker caches.
 */
export async function fetchRemoteVersion(
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<AppVersionInfo | null> {
  if (typeof fetchImpl !== 'function') return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetchImpl(`/version.json?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {Accept: 'application/json'},
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const text = await res.text();
    const parsed = safeJsonParse(text, 4096);
    return parseRemoteVersionPayload(parsed);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export interface UpdateBroadcastMessage {
  type: 'UPDATE_AVAILABLE' | 'UPDATE_APPLYING';
  buildId?: string;
  version?: string;
}

export function createUpdateBroadcastChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  try {
    return new BroadcastChannel(UPDATE_CHANNEL_NAME);
  } catch {
    return null;
  }
}

/**
 * Pure multi-tab coordination helper: passive tabs only reload automatically if
 * they have NO unsaved changes; otherwise they surface the prompt gracefully.
 */
export function resolveRemoteUpdateAction(
  message: UpdateBroadcastMessage,
  hasUnsavedChanges: boolean,
): 'prompt' | 'reload' | 'ignore' {
  if (message.type === 'UPDATE_AVAILABLE') {
    return 'prompt';
  }
  if (message.type === 'UPDATE_APPLYING') {
    return hasUnsavedChanges ? 'prompt' : 'reload';
  }
  return 'ignore';
}
