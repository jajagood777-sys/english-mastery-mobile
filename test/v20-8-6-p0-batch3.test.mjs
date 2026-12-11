import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PRON_RESCUE_CHANNEL,
  resolveRetrievalPauseMs,
  buildHandoverChecklist,
  formatBytesCompact,
  findPrunableRecordings,
  pruneOldRecordings
} from '../p0-radio-storage-handover.mjs';
import { buildRadioPlaylist } from '../radio.mjs';

test('#051 PRON_RESCUE_CHANNEL exposes pron_rescue radio channel and builds playlist', () => {
  assert.equal(PRON_RESCUE_CHANNEL.id, 'pron_rescue');
  const tracks = buildRadioPlaylist({ channel: 'pron_rescue', items: [], readings: [], speeches: [] });
  assert.ok(Array.isArray(tracks) && tracks.length >= 10);
  assert.equal(tracks[0].kind, 'pron_rescue');
  assert.equal(tracks[0].retrievalPauseMs, 3000);
});

test('#052 resolveRetrievalPauseMs honors explicit retrievalPauseMs, pron_rescue 3s default, and shadow fallback', () => {
  assert.equal(resolveRetrievalPauseMs({ kind: 'pron_rescue', retrievalPauseMs: 3000 }), 3000);
  assert.equal(resolveRetrievalPauseMs({ kind: 'pron_rescue' }), 3000);
  assert.equal(resolveRetrievalPauseMs({ kind: 'sentence', retrievalPauseMs: 4200 }), 4200);
  assert.equal(resolveRetrievalPauseMs({ kind: 'sentence' }, { shadowEnabled: true, fallbackMs: 2800 }), 2800);
  assert.equal(resolveRetrievalPauseMs({ kind: 'sentence' }, { shadowEnabled: false }), 0);
});

test('#071 buildHandoverChecklist audits report, pack, Stream A, deferred checks, and recordings completeness', () => {
  const full = buildHandoverChecklist({
    report: { report_id: 'rep_1', total_rated_attempts: 12 },
    data: { dailyPack: { packId: 'p1', title: 'Day 05' }, streamAQueue: [{ term: 'pervade' }], deferredSpeakingChecks: { t1: { c1: true } } },
    expectedRecordingIds: ['r1', 'r2'],
    availableRecordingCount: 2
  });
  assert.equal(full.allReady, true);
  assert.equal(full.items.length, 5);
  assert.ok(full.items.every(i => i.ok));

  const missingRec = buildHandoverChecklist({
    report: { report_id: 'rep_1', total_rated_attempts: 4 },
    data: {},
    expectedRecordingIds: ['r1', 'r2'],
    availableRecordingCount: 1
  });
  assert.equal(missingRec.allReady, false);
  assert.equal(missingRec.items.find(i => i.id === 'recordings').ok, false);
});

test('#081 findPrunableRecordings & pruneOldRecordings remove only >14-day recordings safely', async () => {
  const nowMs = Date.parse('2026-12-05T12:00:00Z');
  const rows = [
    { id: 'old_1', createdAt: '2026-11-10T10:00:00Z', sizeBytes: 512000 },
    { id: 'old_2', createdAt: '2026-11-18T10:00:00Z', sizeBytes: 1024000 },
    { id: 'fresh_1', createdAt: '2026-12-01T10:00:00Z', sizeBytes: 256000 }
  ];
  const scan = findPrunableRecordings(rows, { maxAgeDays: 14, nowMs });
  assert.equal(scan.totalCount, 3);
  assert.equal(scan.prunableCount, 2);
  assert.equal(scan.prunableBytes, 1536000);
  assert.equal(formatBytesCompact(1536000), '1.5 MB');

  const deleted = [];
  const res = await pruneOldRecordings({
    listRecordingsFn: async () => rows,
    deleteRecordingFn: async (id) => { deleted.push(id); },
    maxAgeDays: 14,
    nowMs
  });
  assert.deepEqual(deleted, ['old_1', 'old_2']);
  assert.equal(res.deletedCount, 2);
  assert.equal(res.freedBytes, 1536000);
});

test('v20.8.46 static wiring preserves release-safety line 2, sw precache, and all 4 Batch 3 hooks', () => {
  const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appJs.split('\n')[1], /release-safety\.mjs/);
  assert.match(appJs, /p0-radio-storage-handover\.mjs/);
  assert.match(appJs, /PRON_RESCUE_CHANNEL/);
  assert.match(appJs, /startRetrievalPauseCountdown/);
  assert.match(appJs, /createHandoverChecklistPanel/);
  assert.match(appJs, /createStorageQuotaPanel/);

  const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(swJs, /english-cultivation-static-v20\.8\.46/);
  assert.match(swJs, /p0-radio-storage-handover\.mjs/);
});
