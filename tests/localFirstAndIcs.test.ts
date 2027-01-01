import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  buildSyncOperation,
  bumpEntityVersion,
  computeRetryDelayMs,
  filterEligibleForMigration,
  generateUUID,
  isEligibleForCloudSync,
  resolveConflictStrategy,
  shouldRetryOperation,
  SYNC_MAX_BACKOFF_MS,
  SYNC_MAX_RETRIES,
} from '../src/services/syncQueue';
import {escapeIcsText, generateBirthdayIcs} from '../src/utils/calendarIcs';

test('Demo Mode isolation: demo records are strictly excluded from cloud sync and migration', () => {
  assert.equal(isEligibleForCloudSync({id: 'demo-amara-mwamba', isDemo: true}), false);
  assert.equal(isEligibleForCloudSync({id: 'demo-amara-mwamba', isDemo: false}), false);
  assert.equal(isEligibleForCloudSync({id: 'mem-1', eventId: 'demo-amara-mwamba', isDemo: false}), false);
  assert.equal(isEligibleForCloudSync({id: 'evt-1', isDemo: true}), false);
  assert.equal(isEligibleForCloudSync({id: '8f14e45f-ceea-467f-a8c1-123456789abc', isDemo: false}), true);

  const filtered = filterEligibleForMigration([
    {id: 'demo-amara-mwamba', isDemo: true},
    {id: 'demo-amara-mwamba-mem-1', eventId: 'demo-amara-mwamba', isDemo: true},
    {id: 'real-evt-1', isDemo: false},
    {id: 'real-mem-1', eventId: 'real-evt-1', isDemo: false},
  ]);
  assert.equal(filtered.length, 2);
  assert.deepEqual(
    filtered.map((item) => item.id),
    ['real-evt-1', 'real-mem-1'],
  );
});

test('Sync queue operations: UUID generation, version bumping, backoff cap, and retry limits', () => {
  const id1 = generateUUID();
  const id2 = generateUUID();
  assert.match(id1, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.notEqual(id1, id2);

  assert.equal(bumpEntityVersion(undefined), 1);
  assert.equal(bumpEntityVersion(0), 1);
  assert.equal(bumpEntityVersion(4), 5);
  assert.equal(bumpEntityVersion(-3), 1);

  const op = buildSyncOperation({
    entityType: 'event',
    entityId: id1,
    operationType: 'update',
    payload: {fullName: 'Test'},
    localVersion: 2,
    nowIso: '2027-01-01T12:00:00.000Z',
  });
  assert.equal(op.status, 'pending');
  assert.equal(op.retryCount, 0);
  assert.equal(op.localVersion, 2);
  assert.equal(op.nextAttemptAt, '2027-01-01T12:00:00.000Z');

  // Exponential backoff stays bounded within cap
  const d0 = computeRetryDelayMs(0, 0.5);
  const d2 = computeRetryDelayMs(2, 0.5);
  const dHigh = computeRetryDelayMs(20, 1);
  assert.ok(d2 > d0);
  assert.equal(dHigh, SYNC_MAX_BACKOFF_MS);

  // Retries stop at SYNC_MAX_RETRIES or once synced
  assert.equal(shouldRetryOperation({retryCount: 0, status: 'failed'}), true);
  assert.equal(shouldRetryOperation({retryCount: SYNC_MAX_RETRIES, status: 'failed'}), false);
  assert.equal(shouldRetryOperation({retryCount: 0, status: 'synced'}), false);
});

test('Conflict resolution avoids blind last-write-wins for user data', () => {
  assert.equal(resolveConflictStrategy('event', 2, 2, false, false), 'no-conflict');
  assert.equal(resolveConflictStrategy('theme_preferences', 1, 2), 'auto-remote-if-newer');
  assert.equal(resolveConflictStrategy('event', 2, 3), 'manual-review');
  assert.equal(resolveConflictStrategy('memory', 2, 3), 'preserve-both');
  assert.equal(resolveConflictStrategy('wish', 1, 2), 'merge-append');
});

test('RFC 5545 .ics calendar export: structure, escaping, leap year, and public fields only', () => {
  assert.equal(escapeIcsText('A, B; C\\D\nLine2'), 'A\\, B\\; C\\\\D\\nLine2');

  const ics = generateBirthdayIcs(
    {
      id: 'evt-amara-18',
      fullName: 'Amara Mwamba',
      eventTitle: 'Anniversaire',
      eventMonth: 8,
      eventDay: 18,
      targetYear: 2027,
      personalMessage: 'Paix, joie; santé\nEnsemble',
      language: 'fr',
    },
    new Date('2027-01-01T12:00:00.000Z'),
  );
  assert.ok(ics.includes('\r\n'), 'ICS must use CRLF line endings');
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('VERSION:2.0'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270818'));
  assert.ok(ics.includes('DTEND;VALUE=DATE:20270819'));
  assert.ok(ics.includes('RRULE:FREQ=YEARLY'));
  assert.ok(ics.includes('SUMMARY:Anniversaire — Amara Mwamba'));
  assert.ok(ics.includes('Paix\\, joie\\; santé\\nEnsemble'));
  assert.ok(ics.includes('END:VCALENDAR'));

  // Feb 29 on a non-leap year (2027) adjusts safely to Feb 28 with yearly leap-safe RRULE
  const leapIcs = generateBirthdayIcs(
    {
      id: 'evt-leap',
      fullName: 'Test Leap',
      eventTitle: 'Anniversaire',
      eventMonth: 2,
      eventDay: 29,
      targetYear: 2027,
    },
    new Date('2027-01-01T12:00:00.000Z'),
  );
  assert.ok(leapIcs.includes('DTSTART;VALUE=DATE:20270228'));
  assert.ok(leapIcs.includes('DTEND;VALUE=DATE:20270301'));
  assert.ok(leapIcs.includes('RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1'));
});

test('Supabase SQL migrations enforce RLS on every public table and zero unsafe auth checks', () => {
  const mig1 = fs.readFileSync(
    path.resolve('supabase/migrations/20270101000001_initial_schema.sql'),
    'utf8',
  );
  const mig2 = fs.readFileSync(
    path.resolve('supabase/migrations/20270101000002_storage_and_public_shares.sql'),
    'utf8',
  );
  const combined = `${mig1}\n${mig2}`;

  const expectedTables = [
    'public.profiles',
    'public.events',
    'public.memories',
    'public.wishes',
    'public.theme_preferences',
    'public.devices',
    'public.sync_metadata',
    'public.public_shares',
    'public.guestbook_messages',
  ];

  for (const table of expectedTables) {
    assert.ok(
      combined.includes(`alter table ${table} enable row level security;`),
      `RLS must be enabled on ${table}`,
    );
  }

  const executableSql = combined
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('--'))
    .join('\n');

  assert.ok(
    !executableSql.toLowerCase().includes('user_metadata'),
    'Never use user_metadata for authz',
  );
  assert.ok(
    !executableSql.toLowerCase().includes('service_role'),
    'Never embed service_role grants/keys',
  );
  assert.ok(combined.includes('(select auth.uid())'), 'Policies must use scalar auth.uid() subquery');
  assert.ok(combined.includes("public = false"), 'user-media storage bucket must stay private');
  assert.ok(combined.includes('public_token_hash'), 'Public share tokens must be hashed');

  const configToml = fs.readFileSync(path.resolve('supabase/config.toml'), 'utf8');
  assert.ok(
    configToml.includes('enable_anonymous_sign_ins = false'),
    'Guest mode must not rely on anonymous Supabase accounts',
  );

  const envExample = fs.readFileSync(path.resolve('.env.example'), 'utf8');
  assert.ok(envExample.includes('VITE_SUPABASE_URL='));
  assert.ok(envExample.includes('VITE_SUPABASE_PUBLISHABLE_KEY='));
});

test('Cloud migration determinism & browser-safe Supabase client guarantees', async () => {
  const {deterministicUuidFromLocalId, isValidUuid} = await import('../src/services/cloudSync');
  const existing = '8f14e45f-ceea-467f-a8c1-123456789abc';
  assert.equal(isValidUuid(existing), true);
  assert.equal(await deterministicUuidFromLocalId('event', existing), existing);

  const legacyA = await deterministicUuidFromLocalId('event', 'evt-1700000001');
  const legacyARepeat = await deterministicUuidFromLocalId('event', 'evt-1700000001');
  const legacyB = await deterministicUuidFromLocalId('event', 'evt-1700000002');
  assert.equal(isValidUuid(legacyA), true);
  assert.equal(legacyA, legacyARepeat, 'Repeated migration must yield identical UUID');
  assert.notEqual(legacyA, legacyB);

  const clientSrc = fs.readFileSync(path.resolve('src/infrastructure/supabase/client.ts'), 'utf8');
  const syncSrc = fs.readFileSync(path.resolve('src/services/cloudSync.ts'), 'utf8');
  assert.ok(!clientSrc.toLowerCase().includes('service_role'), 'Client must never reference service_role');
  assert.ok(!syncSrc.includes('deleteDatabase'), 'Migration must never delete local IndexedDB');
  assert.ok(syncSrc.includes('filterEligibleForMigration'), 'Migration must filter out Demo Mode records');
});
