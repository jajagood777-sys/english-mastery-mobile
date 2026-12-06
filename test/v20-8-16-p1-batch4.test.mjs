import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  QUIET_CONSOLIDATION_WINDOW_MS,
  getQuietConsolidationRemainingMs,
  computeWeeklyHealthKpis,
  pickBusyDayMvdQueue
} from '../p1-listening-progress-ergo.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v20.8.24 #052: quiet consolidation window calculates remaining ms inside 6-minute buffer', () => {
  const now = 1_700_000_000_000;
  assert.equal(getQuietConsolidationRemainingMs(now - 60_000, now), QUIET_CONSOLIDATION_WINDOW_MS - 60_000);
  assert.equal(getQuietConsolidationRemainingMs(now - 7 * 60_000, now), 0);
  assert.equal(getQuietConsolidationRemainingMs(0, now), 0);
});

test('v20.8.24 #074: computeWeeklyHealthKpis computes accurate 7-day metrics from real state', () => {
  const now = new Date('2026-12-06T02:00:00Z');
  const state = {
    sessions: [
      { startedAt: '2026-12-05T10:00:00Z', activeMs: 900_000 },
      { startedAt: '2026-11-20T10:00:00Z', activeMs: 3_600_000 }
    ],
    vocabularyAttempts: [
      { id: 'v1', at: '2026-12-05T10:05:00Z', correct: true },
      { id: 'v2', at: '2026-12-05T10:06:00Z', correct: false },
      { id: 'v3', at: '2026-12-05T10:07:00Z', correct: true, rehearsal: true }
    ],
    transferAttempts: [
      { id: 't1', at: '2026-12-05T10:10:00Z', skipped: false },
      { id: 't2', at: '2026-12-05T10:11:00Z', skipped: true }
    ],
    readingRetellingAttempts: [{ id: 'r1', at: '2026-12-05T10:12:00Z' }],
    streamAQueue: [{ id: 'sa:1', term: 'pervade' }, { id: 'sa:2', term: 'mitigate' }],
    items: [
      { id: 'i1', dueAt: '2026-12-05T00:00:00Z', status: 'N' },
      { id: 'i2', dueAt: '2026-12-10T00:00:00Z', status: 'K' }
    ]
  };
  const k = computeWeeklyHealthKpis(state, now);
  assert.equal(k.activeMinutes7d, 15);
  assert.equal(k.vocabFirstAccPct, 50);
  assert.equal(k.outputCount7d, 2);
  assert.equal(k.streamACount, 2);
  assert.equal(k.dueCount, 1);
});

test('v20.8.24 #075: pickBusyDayMvdQueue prioritizes due N/V items and caps to 5', () => {
  const now = new Date('2026-12-06T02:00:00Z');
  const items = [
    { id: '1', status: 'K', dueAt: '2026-12-05T00:00:00Z' },
    { id: '2', status: 'N', dueAt: '2026-12-05T00:00:00Z' },
    { id: '3', status: 'V', dueAt: '2026-12-04T00:00:00Z' },
    { id: '4', status: 'N', dueAt: '2026-12-03T00:00:00Z' },
    { id: '5', status: 'V', dueAt: '2026-12-05T00:00:00Z' },
    { id: '6', status: 'K', dueAt: '2026-12-02T00:00:00Z' }
  ];
  const picked = pickBusyDayMvdQueue(items, 5, now);
  assert.equal(picked.length, 5);
  assert.equal(picked[0].id, '4');
  assert.equal(picked[1].id, '2');
});

test('v20.8.24 static wiring preserves sw precache and all 4 P1 Batch 4 hooks', () => {
  assert.match(swSrc, /english-cultivation-static-v20\.8\.24/);
  assert.match(swSrc, /\.\/p1-listening-progress-ergo\.mjs/);
  assert.match(appSrc, /createStreamAQueueDrawerCard/);
  assert.match(appSrc, /createQuietConsolidationBanner/);
  assert.match(appSrc, /createWeeklyHealthKpiCard/);
  assert.match(appSrc, /pickBusyDayMvdQueue/);
});
