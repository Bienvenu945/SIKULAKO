import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CHUNK_RELOAD_MAX_ATTEMPTS,
  CHUNK_RELOAD_STORAGE_KEY,
  CHUNK_RELOAD_WINDOW_MS,
  clearChunkReloadGuard,
  evaluateChunkReloadGuard,
  fetchRemoteVersion,
  isChunkLoadError,
  isNewerBuildAvailable,
  parseRemoteVersionPayload,
  resolveRemoteUpdateAction,
  shouldCheckForUpdates,
  UPDATE_CHECK_COOLDOWN_MS,
} from '../src/services/updateManager';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

test('First installation: parseRemoteVersionPayload validates authentic payloads and rejects tampered ones', () => {
  const valid = parseRemoteVersionPayload({
    app: 'SIKU_LAKO',
    version: '1.2.0',
    buildId: '20270101-abcd12',
    builtAt: '2027-01-01T10:00:00.000Z',
  });
  assert.ok(valid);
  assert.equal(valid.app, 'SIKU_LAKO');
  assert.equal(valid.version, '1.2.0');
  assert.equal(valid.buildId, '20270101-abcd12');

  assert.equal(parseRemoteVersionPayload(null), null);
  assert.equal(parseRemoteVersionPayload({app: 'OTHER', version: '1.0.0', buildId: 'x'}), null);
  assert.equal(parseRemoteVersionPayload({app: 'SIKU_LAKO', version: '', buildId: 'x'}), null);
  assert.equal(parseRemoteVersionPayload({app: 'SIKU_LAKO', version: '1.0.0'}), null);
});

test('Existing user after deployment: isNewerBuildAvailable detects version or buildId changes', () => {
  const current = {version: '1.0.0', buildId: 'build-aaa'};
  assert.equal(isNewerBuildAvailable(current, {version: '1.0.0', buildId: 'build-aaa'}), false);
  assert.equal(isNewerBuildAvailable(current, {version: '1.0.0', buildId: 'build-bbb'}), true);
  assert.equal(isNewerBuildAvailable(current, {version: '1.0.1', buildId: 'build-aaa'}), true);
  assert.equal(isNewerBuildAvailable(current, null), false);

  // Dev builds must never trigger spurious production update prompts
  assert.equal(
    isNewerBuildAvailable({version: '0.0.0', buildId: 'dev'}, {version: '1.0.0', buildId: 'prod-1'}),
    false,
  );
});

test('Offline/online transitions & cooldown throttling: shouldCheckForUpdates', () => {
  const t0 = 1_000_000;
  // Offline never checks
  assert.equal(shouldCheckForUpdates(null, t0, false, false), false);
  assert.equal(shouldCheckForUpdates(null, t0, false, true), false);

  // First check while online is allowed
  assert.equal(shouldCheckForUpdates(null, t0, true, false), true);

  // Within cooldown window, automatic foreground checks are throttled
  assert.equal(shouldCheckForUpdates(t0, t0 + UPDATE_CHECK_COOLDOWN_MS - 1, true, false), false);

  // Forced manual check or reconnect bypasses cooldown
  assert.equal(shouldCheckForUpdates(t0, t0 + 1000, true, true), true);

  // After cooldown, automatic check resumes
  assert.equal(shouldCheckForUpdates(t0, t0 + UPDATE_CHECK_COOLDOWN_MS, true, false), true);
});

test('Interrupted downloads: fetchRemoteVersion fails safely without throwing', async () => {
  // Network abort / interrupted connection
  const failingFetch = async () => {
    throw new TypeError('Failed to fetch');
  };
  assert.equal(await fetchRemoteVersion(failingFetch as unknown as typeof fetch), null);

  // Non-OK HTTP status
  const serverErrorFetch = async () =>
    new Response('Service Unavailable', {status: 503});
  assert.equal(await fetchRemoteVersion(serverErrorFetch as unknown as typeof fetch), null);

  // Corrupted / truncated JSON payload
  const truncatedFetch = async () =>
    new Response('{"app":"SIKU_LAKO","ver', {status: 200});
  assert.equal(await fetchRemoteVersion(truncatedFetch as unknown as typeof fetch), null);

  // Valid response uses cache: 'no-store'
  let capturedInit: RequestInit | undefined;
  const okFetch = async (_input: RequestInfo | URL, init?: RequestInit) => {
    capturedInit = init;
    return new Response(
      JSON.stringify({
        app: 'SIKU_LAKO',
        version: '2.0.0',
        buildId: 'prod-200',
        builtAt: '2027-01-01T12:00:00.000Z',
      }),
      {status: 200, headers: {'Content-Type': 'application/json'}},
    );
  };
  const result = await fetchRemoteVersion(okFetch as unknown as typeof fetch);
  assert.ok(result);
  assert.equal(result.version, '2.0.0');
  assert.equal(capturedInit?.cache, 'no-store');
});

test('Multiple open tabs & unsaved changes: resolveRemoteUpdateAction protects active forms', () => {
  // Broadcast of available update always prompts without forcing reload
  assert.equal(resolveRemoteUpdateAction({type: 'UPDATE_AVAILABLE'}, false), 'prompt');
  assert.equal(resolveRemoteUpdateAction({type: 'UPDATE_AVAILABLE'}, true), 'prompt');

  // When another tab clicks "Mettre à jour":
  // - clean tabs can reload seamlessly
  // - tabs with unsaved form edits stay on the page and show the prompt
  assert.equal(resolveRemoteUpdateAction({type: 'UPDATE_APPLYING'}, false), 'reload');
  assert.equal(resolveRemoteUpdateAction({type: 'UPDATE_APPLYING'}, true), 'prompt');
});

test('Vite dynamic import & preload errors: detection and loop-proof reload guard', () => {
  assert.equal(
    isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/foo.js')),
    true,
  );
  assert.equal(isChunkLoadError(new Error('Importing a module script failed.')), true);
  assert.equal(isChunkLoadError(new Error('Unable to preload CSS for /assets/style.css')), true);
  assert.equal(isChunkLoadError(new Error('Loading chunk 42 failed')), true);
  assert.equal(isChunkLoadError(new Error('Regular validation error')), false);

  const storage = createMemoryStorage();
  const t0 = 5_000_000;

  // Attempt 1 & 2 allowed inside window
  const a1 = evaluateChunkReloadGuard(storage, t0);
  assert.equal(a1.shouldReload, true);
  assert.equal(a1.nextRecord.count, 1);

  const a2 = evaluateChunkReloadGuard(storage, t0 + 1000);
  assert.equal(a2.shouldReload, true);
  assert.equal(a2.nextRecord.count, CHUNK_RELOAD_MAX_ATTEMPTS);

  // Attempt 3 within the same window is blocked to prevent infinite reload loops
  const a3 = evaluateChunkReloadGuard(storage, t0 + 2000);
  assert.equal(a3.shouldReload, false);

  // After window expires, guard resets safely
  const a4 = evaluateChunkReloadGuard(storage, t0 + CHUNK_RELOAD_WINDOW_MS + 1);
  assert.equal(a4.shouldReload, true);
  assert.equal(a4.nextRecord.count, 1);

  // Explicit clear resets guard
  clearChunkReloadGuard(storage);
  assert.equal(storage.getItem(CHUNK_RELOAD_STORAGE_KEY), null);
});

test('HTTP cache policies in vercel.json follow production PWA best practices', () => {
  const raw = fs.readFileSync(path.resolve('vercel.json'), 'utf8');
  const config = JSON.parse(raw) as {
    headers: Array<{source: string; headers: Array<{key: string; value: string}>}>;
  };
  const getCacheControl = (source: string): string | undefined => {
    const entry = config.headers.find((h) => h.source === source);
    return entry?.headers.find((h) => h.key.toLowerCase() === 'cache-control')?.value;
  };

  const rootCC = getCacheControl('/');
  const htmlCC = getCacheControl('/index.html');
  const assetsCC = getCacheControl('/assets/(.*)');
  const swCC = getCacheControl('/sw.js');
  const workboxCC = getCacheControl('/workbox-(.*).js');
  const registerSwCC = getCacheControl('/registerSW.js');
  const versionCC = getCacheControl('/version.json');

  assert.equal(rootCC, 'no-cache, must-revalidate');
  assert.equal(htmlCC, 'no-cache, must-revalidate');
  assert.ok(!htmlCC?.includes('immutable'));

  assert.ok(assetsCC?.includes('immutable'));
  assert.ok(assetsCC?.includes('max-age=31536000'));

  for (const [label, value] of [
    ['/sw.js', swCC],
    ['/workbox-(.*).js', workboxCC],
    ['/registerSW.js', registerSwCC],
    ['/version.json', versionCC],
  ]) {
    assert.ok(value?.includes('no-cache'), `${label} must include no-cache`);
    assert.ok(value?.includes('no-store'), `${label} must include no-store`);
    assert.ok(!value?.includes('immutable'), `${label} must never be immutable`);
  }
});

test('User data preservation & single SW registration guarantees', () => {
  const managerSrc = fs.readFileSync(path.resolve('src/services/updateManager.ts'), 'utf8');
  const hookSrc = fs.readFileSync(path.resolve('src/hooks/useAppUpdate.ts'), 'utf8');
  const mainSrc = fs.readFileSync(path.resolve('src/main.tsx'), 'utf8');

  // Never wipe user IndexedDB or localStorage during updates
  for (const src of [managerSrc, hookSrc]) {
    assert.ok(!src.includes('deleteDatabase'), 'Update logic must never delete IndexedDB');
    assert.ok(!src.includes('localStorage.clear'), 'Update logic must never clear localStorage');
  }

  // Ensure no duplicate registerSW call in main.tsx
  assert.ok(!mainSrc.includes('registerSW'), 'main.tsx must not register a duplicate SW');
  assert.ok(hookSrc.includes('registerSW'), 'useAppUpdate.ts must be the single SW registrar');
});
