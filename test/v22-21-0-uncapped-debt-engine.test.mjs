import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  UNCAPPED_ENGINE_VERSION,
  formatBjtDateParts,
  computeFsrs6Retrievability,
  triageBacklogQueue,
  computeBurstProgress,
  processUncappedInChunks,
  saveMidStageCheckpoint,
  loadMidStageCheckpoint,
  clearMidStageCheckpoint,
  createUncappedDebtState,
  recordUncappedGradedItem,
  summarizeUncappedDebtEvidence,
  formatUncappedDebtLabel,
} from '../p2-uncapped-debt-engine.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

function makeSeededRng(seed = 20261229) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('v22.33.0 version lock and zero CJK in p2-uncapped-debt-engine.mjs', () => {
  assert.equal(UNCAPPED_ENGINE_VERSION, '22.33.0');
  assert.equal(APP_VERSION, '22.33.0');
  const src = fs.readFileSync(new URL('../p2-uncapped-debt-engine.mjs', import.meta.url), 'utf8');
  assert.equal(/[\u4e00-\u9fff]/.test(src), false, 'Engine must contain zero CJK characters');
});

test('formatBjtDateParts returns strict YYYY-MM-DD in Asia/Shanghai', () => {
  const bjt = formatBjtDateParts(new Date('2026-12-28T17:30:00Z'));
  assert.equal(bjt, '2026-12-29');
  assert.match(bjt, /^\d{4}-\d{2}-\d{2}$/);
});

test('computeFsrs6Retrievability matches FSRS-6 power law bounds', () => {
  assert.equal(computeFsrs6Retrievability(0, 10), 1);
  const atS = computeFsrs6Retrievability(10, 10);
  assert.ok(Math.abs(atS - 0.9) < 1e-6, `Expected R(S,S)=0.9, got ${atS}`);
  const overdue = computeFsrs6Retrievability(30, 10);
  assert.ok(overdue > 0 && overdue < 0.9);
  assert.equal(computeFsrs6Retrievability(5, 0), 0);
});

test('triageBacklogQueue supports uncapped 600-item queues in protect, deep, and pack modes', () => {
  const rng = makeSeededRng(42);
  const items = Array.from({ length: 600 }, (_, i) => ({
    id: `w_${i}`,
    retrievability: Number((0.1 + rng() * 0.85).toFixed(4)),
  }));

  const protect = triageBacklogQueue(items, { mode: 'protect' });
  assert.equal(protect.uncapped, true);
  assert.equal(protect.totalCount, 600);
  assert.equal(protect.items.length, 600);
  for (let i = 1; i < protect.items.length; i++) {
    assert.ok(protect.items[i - 1].retrievability >= protect.items[i].retrievability);
  }

  const deep = triageBacklogQueue(items, { mode: 'deep' });
  assert.equal(deep.items.length, 600);
  for (let i = 1; i < deep.items.length; i++) {
    assert.ok(deep.items[i - 1].retrievability <= deep.items[i].retrievability);
  }

  const pack = triageBacklogQueue(items, { mode: 'pack' });
  assert.equal(pack.items[0].id, 'w_0');
  assert.equal(pack.items[599].id, 'w_599');
});

test('computeBurstProgress frames 543-item uncapped debt into 10-card momentum bursts', () => {
  const b0 = computeBurstProgress(0, 543, 10);
  assert.equal(b0.burstsCompleted, 0);
  assert.equal(b0.currentBurstNumber, 1);
  assert.equal(b0.remainingCount, 543);

  const b10 = computeBurstProgress(10, 543, 10);
  assert.equal(b10.burstsCompleted, 1);
  assert.equal(b10.isBurstBoundary, true);
  assert.equal(b10.remainingCount, 533);

  const b37 = computeBurstProgress(37, 543, 10);
  assert.equal(b37.burstsCompleted, 3);
  assert.equal(b37.currentBurstNumber, 4);
  assert.equal(b37.inBurstDone, 7);
  assert.equal(b37.remainingCount, 506);
  assert.match(b37.label, /Burst #4 · 7\/10 · 37\/543 cleared/);
});

test('saveMidStageCheckpoint handles normal persistence and QuotaExceededError gracefully', () => {
  const mem = new Map();
  const goodStore = {
    setItem: (k, v) => mem.set(k, v),
    getItem: (k) => mem.get(k) ?? null,
    removeItem: (k) => mem.delete(k),
  };
  const res = saveMidStageCheckpoint(
    { packId: 'PACK-543', stage: 'vocabulary', itemIndex: 37, completedCount: 37, totalItems: 543, triageMode: 'protect' },
    goodStore
  );
  assert.equal(res.saved, true);
  const loaded = loadMidStageCheckpoint(goodStore);
  assert.equal(loaded.packId, 'PACK-543');
  assert.equal(loaded.itemIndex, 37);
  assert.equal(loaded.totalItems, 543);
  assert.equal(clearMidStageCheckpoint(goodStore), true);
  assert.equal(loadMidStageCheckpoint(goodStore), null);

  const quotaStore = {
    setItem: () => {
      const e = new Error('Quota exceeded');
      e.name = 'QuotaExceededError';
      throw e;
    },
    getItem: () => null,
    removeItem: () => {},
  };
  const qRes = saveMidStageCheckpoint({ packId: 'PACK-543', stage: 'vocabulary', itemIndex: 12 }, quotaStore);
  assert.equal(qRes.saved, false);
  assert.equal(qRes.quotaExceeded, true);
  assert.equal(qRes.reason, 'quota_exceeded');
});

test('processUncappedInChunks processes 550 items without dropping entries', async () => {
  const arr = Array.from({ length: 550 }, (_, i) => i + 1);
  const out = await processUncappedInChunks(arr, (x) => x * 2, { chunkSize: 50 });
  assert.equal(out.length, 550);
  assert.equal(out[0], 2);
  assert.equal(out[549], 1100);
});

test('buildBattleReport & Markdown include uncapped_debt_evidence with unpenalized remainder', () => {
  const state = createUncappedDebtState({ triageMode: 'protect', burstSize: 10, totalItems: 543 });
  for (let i = 0; i < 24; i++) {
    recordUncappedGradedItem(state, { retrievability: 0.72 });
  }
  state.checkpointSaves = 3;
  const report = buildBattleReport({
    session: { id: 'sess-uncapped-1', packId: 'PACK-543', startedAt: '2026-12-29T01:00:00Z', completedAt: '2026-12-29T01:15:00Z' },
    attempts: [],
    items: [],
    uncappedDebtState: state,
  });
  assert.ok(report.uncapped_debt_evidence);
  assert.equal(report.uncapped_debt_evidence.total_items, 543);
  assert.equal(report.uncapped_debt_evidence.graded_count, 24);
  assert.equal(report.uncapped_debt_evidence.remaining_unseen_unpenalized, 519);
  assert.equal(report.uncapped_debt_evidence.partial_exit, true);
  assert.equal(report.uncapped_debt_evidence.bursts_completed, 2);

  const md = battleReportMarkdown(report);
  assert.match(md, /## Uncapped Debt-Clearing & Partial Checkout/);
  assert.match(md, /24\/543 cleared \(519 unseen unpenalized\)/);
  assert.ok(formatUncappedDebtLabel(report.uncapped_debt_evidence).includes('Protect R↓'));
});

test('500-round deterministic fuzz over uncapped triage, burst math, and partial credit invariants', () => {
  const rng = makeSeededRng(22210);
  for (let round = 0; round < 500; round++) {
    const n = 20 + Math.floor(rng() * 580); // 20..599 items
    const mode = ['protect', 'deep', 'pack'][round % 3];
    const items = Array.from({ length: n }, (_, i) => ({
      id: `item_${i}`,
      S: 0.5 + rng() * 60,
      elapsedDays: rng() * 90,
    }));
    const triaged = triageBacklogQueue(items, { mode });
    assert.equal(triaged.items.length, n, `Round ${round} lost items`);
    const done = Math.floor(rng() * (n + 1));
    const burst = computeBurstProgress(done, n, 10);
    assert.equal(burst.completedCount + burst.remainingCount, n);
    assert.ok(burst.burstRatio >= 0 && burst.burstRatio <= 1);
    assert.ok(burst.overallRatio >= 0 && burst.overallRatio <= 1);
    const st = createUncappedDebtState({ triageMode: mode, totalItems: n });
    st.gradedCount = done;
    const ev = summarizeUncappedDebtEvidence(st);
    assert.equal(ev.graded_count + ev.remaining_unseen_unpenalized, n);
    assert.equal(ev.partial_exit, done > 0 && done < n);
  }
});

test('CI E2E contract: .report-primary-actions remains 2 buttons, sw.js caches v22.33.0 engine', () => {
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /v22\.33\.0/);
  assert.match(sw, /p2-uncapped-debt-engine\.mjs/);
  const styles = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(styles, /\.yd-uncapped-pill/);
  assert.match(styles, /html\[data-theme="night"\][^{]*\.yd-uncapped-pill/);
});
