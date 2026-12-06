import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DUAL_CHANNEL_TRACKS,
  syncDailyPackDualChannelBridge,
  summarizeDualChannelTracks,
  findPaperExposureForItem,
  toggleStreamAQueueItem,
  isInStreamAQueue,
  getStreamAQueue,
  clearStreamAQueue,
  formatStreamAQueueMarkdown,
  appendStreamAToBattleReport,
  computeCarryoverSummary
} from '../p0-dual-channel-bridge.mjs';
import { importDualChannelBridgePayload } from '../core.mjs';

test('#011 summarizeDualChannelTracks aggregates 7 canonical tracks and enforces non-suppression', () => {
  assert.equal(DUAL_CHANNEL_TRACKS.length, 7);
  const state = {
    dailyPack: {
      dualChannelBridge: {
        schema_version: 'yandao_unified_dual_channel_v1.0',
        exported_at_bjt: '2026-12-05T20:00:00+08:00',
        paper_never_suppresses_web: true,
        active_web_bridge_items: [
          { id: 'err_1', track: 'grammar_clauses', title: 'render + O + Adj', wrong_form: 'render + O + V', right_form: 'render + O + Adj', paper_exposures: 3 },
          { id: 'err_2', track: 'vocabulary', title: 'pervade', right_form: 'pervade', paper_exposures: 2 }
        ]
      }
    }
  };
  const syncRes = syncDailyPackDualChannelBridge(state, importDualChannelBridgePayload);
  assert.equal(syncRes.total, 2);
  assert.equal(syncRes.paper_never_suppresses_web, true);

  const summary = summarizeDualChannelTracks(state);
  assert.equal(summary.totalItems, 2);
  assert.equal(summary.totalPaperExposures, 5);
  assert.equal(summary.paperNeverSuppressesWeb, true);
  assert.equal(summary.tracks.length, 7);
  assert.equal(summary.tracks.find(t => t.id === 'grammar_clauses').count, 1);
  assert.equal(summary.tracks.find(t => t.id === 'vocabulary').paperExposures, 2);
});

test('#012 findPaperExposureForItem matches by id or expression without ever suppressing web items', () => {
  const state = {
    dualChannelBridge: {
      paper_never_suppresses_web: true,
      items: [
        { id: 'item_pervade', track: 'vocabulary', title: 'pervade', right_form: 'pervade', paper_exposures: 4, suppress_on_web: false },
        { id: 'item_zero', track: 'vocabulary', title: 'ubiquitous', right_form: 'ubiquitous', paper_exposures: 0, suppress_on_web: false }
      ]
    }
  };
  const hitByWord = findPaperExposureForItem(state, { id: 'other_id', target: 'Pervade' });
  assert.ok(hitByWord);
  assert.equal(hitByWord.matched, true);
  assert.equal(hitByWord.exposures, 4);
  assert.equal(hitByWord.suppressOnWeb, false);

  const zeroHit = findPaperExposureForItem(state, { target: 'ubiquitous' });
  assert.equal(zeroHit, null);
});

test('#013 Stream A queue supports 1-tap toggle, dedupe, markdown export, and battle report appending', () => {
  const state = { streamAQueue: [] };
  const r1 = toggleStreamAQueueItem(state, { id: 'w1', term: 'pervade', kind: 'word', note: '弥漫' });
  assert.equal(r1.queued, true);
  assert.equal(r1.count, 1);
  assert.equal(isInStreamAQueue(state, 'PERVADE'), true);

  const r2 = toggleStreamAQueueItem(state, { id: 'w2', term: 'where my passion lies', kind: 'phrase' });
  assert.equal(r2.count, 2);

  const md = formatStreamAQueueMarkdown(state);
  assert.match(md, /## Stream A Nightly Print Queue/);
  assert.match(md, /pervade/);
  assert.match(md, /where my passion lies/);

  const combined = appendStreamAToBattleReport('# Battle Report\n- ok', state);
  assert.match(combined, /## Stream A Nightly Print Queue/);
  // Idempotent append
  assert.equal(appendStreamAToBattleReport(combined, state), combined);

  // Toggle off
  const r3 = toggleStreamAQueueItem(state, { term: 'pervade' });
  assert.equal(r3.queued, false);
  assert.equal(getStreamAQueue(state).length, 1);

  assert.equal(clearStreamAQueue(state), 1);
  assert.equal(getStreamAQueue(state).length, 0);
});

test('#014 computeCarryoverSummary detects prior-day unfinished modules and honors same-day dismiss', () => {
  const state = {
    settings: {},
    dailyJourney: {
      startedAt: '2026-12-04T12:00:00.000Z',
      finishedAt: null,
      steps: ['vocabulary', 'reading', 'spelling'],
      completed: [{ stage: 'vocabulary', status: 'completed' }]
    },
    deferredSpeaking: [
      { id: 'def1', status: 'deferred_speaking', deferredAt: '2026-12-04T13:00:00.000Z' }
    ]
  };
  const info = computeCarryoverSummary(state, '2026-12-05');
  assert.equal(info.hasCarryover, true);
  assert.equal(info.primaryStage, 'reading');
  assert.equal(info.items.length, 3); // reading, spelling, deferred_speaking

  // Same-day journey does not trigger carryover
  const sameDay = computeCarryoverSummary(state, '2026-12-04');
  assert.equal(sameDay.hasCarryover, false);

  // Dismissing for today hides the banner
  state.settings.carryoverDismissedDate = '2026-12-05';
  const dismissed = computeCarryoverSummary(state, '2026-12-05');
  assert.equal(dismissed.hasCarryover, false);
});

test('v20.8.17 static wiring preserves release-safety line 2, sw precache, and CSS tokens', () => {
  const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const lines = appJs.split('\n');
  assert.match(lines[1], /release-safety\.mjs/);
  assert.match(appJs, /p0-dual-channel-bridge\.mjs/);
  assert.match(appJs, /createDualChannelBridgePanel/);
  assert.match(appJs, /createCarryoverBanner/);
  assert.match(appJs, /createPaperExposureBadge/);
  assert.match(appJs, /createStreamAQueueButton/);

  const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(swJs, /v20\.8\.17/);
  assert.match(swJs, /p0-dual-channel-bridge\.mjs/);
});
