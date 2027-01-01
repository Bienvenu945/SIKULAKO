import type {
  ConflictResolution,
  SyncEntityType,
  SyncOperation,
  SyncOperationType,
} from '../types/sync';

export const DEMO_RECORD_ID_PREFIX = 'demo-';
export const SYNC_MAX_RETRIES = 6;
export const SYNC_BASE_BACKOFF_MS = 1500;
export const SYNC_MAX_BACKOFF_MS = 5 * 60 * 1000;

/**
 * Generates a RFC 4122 UUID v4 using Web Crypto when available.
 */
export function generateUUID(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new Error('CRYPTO_UNAVAILABLE');
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Ironclad Demo Mode exclusion rule: demo records must NEVER be queued
 * for cloud synchronization or guest-to-account migration.
 */
export function isEligibleForCloudSync(record: {
  id?: string;
  eventId?: string;
  isDemo?: boolean;
}): boolean {
  if (record.isDemo === true) return false;
  if (record.id && record.id.startsWith(DEMO_RECORD_ID_PREFIX)) return false;
  if (record.eventId && record.eventId.startsWith(DEMO_RECORD_ID_PREFIX)) return false;
  return true;
}

export function bumpEntityVersion(currentVersion?: number): number {
  const safe =
    typeof currentVersion === 'number' && Number.isFinite(currentVersion) && currentVersion >= 0
      ? Math.trunc(currentVersion)
      : 0;
  return safe + 1;
}

export interface CreateSyncOperationInput {
  entityType: SyncEntityType;
  entityId: string;
  operationType: SyncOperationType;
  payload: Record<string, unknown>;
  localVersion: number;
  nowIso?: string;
}

export function buildSyncOperation(input: CreateSyncOperationInput): SyncOperation {
  const createdAt = input.nowIso ?? new Date().toISOString();
  return {
    operationId: generateUUID(),
    entityType: input.entityType,
    entityId: input.entityId,
    operationType: input.operationType,
    payload: input.payload,
    localVersion: Math.max(1, Math.trunc(input.localVersion)),
    createdAt,
    status: 'pending',
    retryCount: 0,
    lastError: null,
    nextAttemptAt: createdAt,
  };
}

/**
 * Exponential backoff with bounded jitter for resilient retries.
 */
export function computeRetryDelayMs(
  retryCount: number,
  randomValue = Math.random(),
  baseMs = SYNC_BASE_BACKOFF_MS,
  maxMs = SYNC_MAX_BACKOFF_MS,
): number {
  const safeRetries = Math.max(0, Math.trunc(retryCount));
  const exp = Math.min(maxMs, baseMs * 2 ** safeRetries);
  const clampedRandom = Math.max(0, Math.min(1, randomValue));
  // +/- 20% jitter
  const factor = 0.8 + clampedRandom * 0.4;
  return Math.min(maxMs, Math.round(exp * factor));
}

export function shouldRetryOperation(
  op: Pick<SyncOperation, 'retryCount' | 'status'>,
): boolean {
  if (op.status === 'synced') return false;
  return op.retryCount < SYNC_MAX_RETRIES;
}

/**
 * Domain-specific conflict policy (explicitly avoids blind last-write-wins for user data).
 */
export function resolveConflictStrategy(
  entityType: SyncEntityType,
  localVersion: number,
  remoteVersion: number,
  localDeleted = false,
  remoteDeleted = false,
): ConflictResolution {
  if (localVersion === remoteVersion && localDeleted === remoteDeleted) {
    return 'no-conflict';
  }
  if (entityType === 'theme_preferences') {
    return 'auto-remote-if-newer';
  }
  if (entityType === 'memory') {
    return 'preserve-both';
  }
  if (entityType === 'wish') {
    return 'merge-append';
  }
  return 'manual-review';
}

/**
 * Safely filters a list of records for guest-to-account migration.
 */
export function filterEligibleForMigration<T extends {id?: string; eventId?: string; isDemo?: boolean}>(
  items: readonly T[],
): T[] {
  return items.filter((item) => isEligibleForCloudSync(item));
}
