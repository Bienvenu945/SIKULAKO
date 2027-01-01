export type SyncEntityType = 'event' | 'memory' | 'wish' | 'theme_preferences' | 'profile';

export type SyncOperationType = 'create' | 'update' | 'delete';

export type SyncOperationStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export interface SyncOperation {
  operationId: string;
  entityType: SyncEntityType;
  entityId: string;
  operationType: SyncOperationType;
  payload: Record<string, unknown>;
  localVersion: number;
  createdAt: string;
  status: SyncOperationStatus;
  retryCount: number;
  lastError: string | null;
  nextAttemptAt: string | null;
}

export type MigrationState = 'idle' | 'in_progress' | 'completed' | 'paused' | 'failed';

export interface MigrationMeta {
  key: string;
  accountId: string | null;
  state: MigrationState;
  totalItems: number;
  transferredItems: number;
  lastCompletedBatch: number;
  updatedAt: string;
  lastError: string | null;
}

export type ConflictResolution =
  | 'no-conflict'
  | 'auto-remote-if-newer'
  | 'manual-review'
  | 'preserve-both'
  | 'merge-append';
