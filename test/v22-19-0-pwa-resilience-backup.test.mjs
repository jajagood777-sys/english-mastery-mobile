import { webcrypto } from 'node:crypto';
if (!globalThis.crypto) globalThis.crypto = webcrypto;
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  PWA_RESILIENCE_VERSION,
  isGzipMagicBytes,
  computeSha256Hex,
  compressJsonToGzipBlob,
  decodeBackupFileBytes,
  evaluateStorageQuotaPressure,
  evaluateSafeModeBoot,
  markSafeModeBootHealthy,
  executeSafeModeCacheReset,
  createMultiTabSyncGuard,
  summarizePwaResilienceEvidence
} from '../p2-pwa-resilience-backup-engine.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

test('v22.33.0: Gzip CompressionStream round-trip + SHA-256 digest + legacy plain-JSON fallback', async () => {
  const payload = JSON.stringify({
    version: 22,
    items: Array.from({ length: 40 }, (_, i) => ({
      id: `word_${i}`,
      target: `benchmark_${i}`,
      example: 'Careful longitudinal analysis mitigates cognitive overload across repeated retrieval sessions.'
    }))
  });
  const enc = await compressJsonToGzipBlob(payload);
  assert.equal(enc.gzipped, true);
  assert.equal(isGzipMagicBytes(enc.bytes), true);
  assert.ok(enc.compressedBytes < enc.rawBytes, 'Gzip should shrink repetitive JSON payload');
  assert.equal(enc.sha256.length, 64);

  const decGz = await decodeBackupFileBytes(enc.bytes);
  assert.equal(decGz.format, 'gzip');
  assert.equal(decGz.text, payload);
  assert.equal(decGz.sha256, enc.sha256);

  const plainBytes = new TextEncoder().encode(payload);
  assert.equal(isGzipMagicBytes(plainBytes), false);
  const decJson = await decodeBackupFileBytes(plainBytes);
  assert.equal(decJson.format, 'json');
  assert.equal(decJson.text, payload);
  assert.equal(decJson.sha256, await computeSha256Hex(payload));
});

test('v22.33.0: Storage quota pressure tiers & Safe-Mode boot/reset recovery', async () => {
  assert.equal(evaluateStorageQuotaPressure({ usage: 20_000_000, quota: 100_000_000 }).tier, 'healthy');
  assert.equal(evaluateStorageQuotaPressure({ usage: 75_000_000, quota: 100_000_000 }).tier, 'warn');
  assert.equal(evaluateStorageQuotaPressure({ usage: 90_000_000, quota: 100_000_000 }).tier, 'critical');
  assert.equal(evaluateStorageQuotaPressure({ usage: 0, quota: 0 }).tier, 'unknown');

  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
  const b1 = evaluateSafeModeBoot({ search: '', storage: mockStorage });
  assert.equal(b1.triggered, false);
  const b2 = evaluateSafeModeBoot({ search: '', storage: mockStorage });
  assert.equal(b2.triggered, true);
  assert.equal(b2.reason, 'crash_loop');
  markSafeModeBootHealthy(mockStorage);
  const b3 = evaluateSafeModeBoot({ search: '?safemode=1', storage: mockStorage });
  assert.equal(b3.triggered, true);
  assert.equal(b3.reason, 'query_param');

  const deleted = [];
  const res = await executeSafeModeCacheReset({
    nav: { serviceWorker: { getRegistrations: async () => [{ unregister: async () => true }] } },
    cachesObj: {
      keys: async () => ['english-cultivation-static-v22.33.0', 'unrelated-cache'],
      delete: async (k) => { deleted.push(k); return true; }
    }
  });
  assert.equal(res.unregistered, 1);
  assert.equal(res.deletedCaches, 1);
  assert.deepEqual(deleted, ['english-cultivation-static-v22.33.0']);
});

test('v22.33.0: Multi-tab Web Locks + BroadcastChannel revision guard & BFCache close/resync', async () => {
  let closed = false;
  let remoteEvents = 0;
  class FakeChannel {
    constructor() { this.onmessage = null; }
    postMessage(msg) { this.lastMsg = msg; }
    close() { closed = true; }
  }
  let localRev = 3;
  let lockUsed = false;
  const guard = createMultiTabSyncGuard({
    getRev: () => localRev,
    onRemoteUpdate: () => { remoteEvents += 1; },
    nav: { locks: { request: async (_n, _o, fn) => { lockUsed = true; return fn(); } } },
    BroadcastChannelCtor: FakeChannel
  });
  await guard.withWriteLock(() => { localRev += 1; });
  assert.equal(lockUsed, true);
  assert.equal(guard.broadcastCommit(localRev), true);
  guard.handlePageHide();
  assert.equal(closed, true);
  guard.handlePageShow({ persisted: true });
  assert.equal(remoteEvents, 1);
});

test('v22.33.0: Battle Report & Markdown include PWA Resilience & Backup Integrity telemetry', () => {
  const report = buildBattleReport({
    session: { id: 'sess_res_1', mode: 'journey', startedAt: '2026-12-29T07:00:00Z', endedAt: '2026-12-29T07:20:00Z', activeMs: 1200000 },
    attempts: [],
    items: [],
    pwaResilienceStats: { gzipExports: 1, gzipImports: 1, legacyJsonImports: 0, multiTabResyncs: 2, quotaPct: 18.4 },
    appVersion: APP_VERSION
  });
  assert.ok(report.pwa_resilience_evidence);
  assert.equal(report.pwa_resilience_evidence.gzipExports, 1);
  const md = battleReportMarkdown(report);
  assert.ok(md.includes('## PWA Resilience & Backup Integrity'));
  assert.ok(md.includes('18.4%'));
  assert.equal(summarizePwaResilienceEvidence({}), null);
});

test('v22.33.0: 500-round seeded PRNG fuzz harness proves quota tiers & magic-byte sniffer never throw', () => {
  let seed = 2026122907;
  const nextRand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 500; i += 1) {
    const quota = nextRand() > 0.1 ? Math.floor(nextRand() * 1e9) + 1 : 0;
    const usage = Math.floor(nextRand() * 1.2e9);
    const q = evaluateStorageQuotaPressure({ usage, quota });
    assert.ok(q.pct >= 0 && q.pct <= 100);
    assert.ok(['healthy', 'warn', 'critical', 'unknown'].includes(q.tier));

    const b = new Uint8Array([Math.floor(nextRand() * 256), Math.floor(nextRand() * 256)]);
    assert.equal(isGzipMagicBytes(b), b[0] === 0x1f && b[1] === 0x8b);
  }
});

test('v22.33.0: zero CJK, Day/Night CSS, sw.js precache & version lock', () => {
  const eng = fs.readFileSync(new URL('../p2-pwa-resilience-backup-engine.mjs', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(/[\u4e00-\u9fff]/.test(eng), false, 'p2-pwa-resilience-backup-engine.mjs must have 0 CJK');
  assert.equal(PWA_RESILIENCE_VERSION, '22.33.0');
  assert.equal(APP_VERSION, '22.33.0');
  assert.equal(pkg.version, '22.33.0');
  assert.ok(sw.includes('english-cultivation-static-v22.33.0'));
  assert.ok(sw.includes("'./p2-pwa-resilience-backup-engine.mjs'"));
  assert.ok(app.includes('./p2-pwa-resilience-backup-engine.mjs'));
  assert.ok(app.includes('22.33.0'));
  assert.ok(css.includes('.yd-quota-gauge'));
  assert.ok(css.includes('html[data-theme="night"] .yd-quota-gauge'));
  assert.equal(css.includes('body[data-theme="night"]'), false);
});
