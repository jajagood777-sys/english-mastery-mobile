import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';
import {
  SR_CALIBRATION_VERSION,
  SR_CALIBRATION_MIN_SAMPLES,
  SR_MAX_REQUEUE_PER_ITEM,
  bjtDateKey,
  computeImplicitConfidence,
  createEmptySrCalibrationState,
  normalizeSrCalibrationState,
  recordSrTrialOutcome,
  planIntraSessionRequeue,
  summarizeSrCalibration,
  formatSrCalibrationLabel
} from '../p2-sr-calibration-engine.mjs';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('v22.22.2: version constants, sw precache, and night-theme CSS contract align', () => {
  assert.equal(APP_VERSION, '22.22.2');
  assert.equal(SR_CALIBRATION_VERSION, '22.22.2');
  const swSrc = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(swSrc.includes('english-cultivation-static-v22.22.2'));
  assert.ok(swSrc.includes("'./p2-sr-calibration-engine.mjs'"));
  const cssSrc = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.ok(cssSrc.includes('html[data-theme="night"] .yd-sr-cal-pill'));
  assert.ok(cssSrc.includes('@media (forced-colors: active)'));
  assert.ok(!cssSrc.includes('body[data-theme="night"] .yd-sr-cal-pill'));
});

test('v22.22.2: bjtDateKey uses Asia/Shanghai timezone across UTC midnight', () => {
  // 2026-12-28T16:30:00Z is 2026-12-29T00:30:00+08:00
  const ts = Date.parse('2026-12-28T16:30:00Z');
  assert.equal(bjtDateKey(ts), '2026-12-29');
});

test('v22.22.2: implicit confidence excludes sub-350ms taps and clamps to [0.05, 0.95]', () => {
  const cFast = computeImplicitConfidence({ status: 'K', latencyMs: 1000, medianLatencyMs: 2000 });
  const cSlow = computeImplicitConfidence({ status: 'K', latencyMs: 4000, medianLatencyMs: 2000 });
  assert.ok(cFast > cSlow);
  assert.ok(cFast <= 0.95 && cSlow >= 0.05);

  const st0 = createEmptySrCalibrationState();
  const resSkipTap = recordSrTrialOutcome(st0, { itemKey: 'alpha', status: 'K', latencyMs: 120 });
  assert.equal(resSkipTap.sampleRecorded, false);
  assert.equal(resSkipTap.state.calBuf.length, 0);
});

test('v22.22.2: cross-day stabilization requires >=2 distinct BJT days and >=2 clean wins; lapse resets transfer tier', () => {
  let state = createEmptySrCalibrationState();
  const day1 = Date.parse('2026-12-28T10:00:00Z');
  const day2 = Date.parse('2026-12-29T10:00:00Z');

  state = recordSrTrialOutcome(state, { itemKey: 'parallel', status: 'K', latencyMs: 1500, nowMs: day1 }).state;
  assert.equal(state.items.parallel.ct, 0);
  assert.equal(state.items.parallel.cs, 1);

  state = recordSrTrialOutcome(state, { itemKey: 'parallel', status: 'K', latencyMs: 1400, nowMs: day1 + 3600_000 }).state;
  assert.equal(state.items.parallel.ct, 0, 'same day should not unlock transfer tier');

  state = recordSrTrialOutcome(state, { itemKey: 'parallel', status: 'K', latencyMs: 1300, nowMs: day2 }).state;
  assert.equal(state.items.parallel.ct, 1, '2 distinct BJT days + streak>=2 unlocks transfer');

  state = recordSrTrialOutcome(state, { itemKey: 'parallel', status: 'N', latencyMs: 2200, nowMs: day2 + 120_000 }).state;
  assert.equal(state.items.parallel.ct, 0, 'lapse drops item back to stabilization');
  assert.equal(state.items.parallel.cs, 0);
});

test('v22.22.2: intra-session requeue enforces lag>=4, cap=2, and skips K ratings', () => {
  const baseQ = ['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6'];
  const kRes = planIntraSessionRequeue({ queue: baseQ, currentIndex: 0, itemId: 'w0', status: 'K' });
  assert.equal(kRes.inserted, false);

  const r1 = planIntraSessionRequeue({ queue: baseQ, currentIndex: 0, itemId: 'w0', status: 'N', requeueCounts: {} });
  assert.equal(r1.inserted, true);
  assert.equal(r1.insertAt, 5);
  assert.equal(r1.queue[5], 'w0');

  const r2 = planIntraSessionRequeue({ queue: r1.queue, currentIndex: 2, itemId: 'w0', status: 'V', requeueCounts: r1.requeueCounts });
  assert.equal(r2.inserted, true);
  assert.equal(r2.requeueCounts.w0, 2);

  const r3 = planIntraSessionRequeue({ queue: r2.queue, currentIndex: 2, itemId: 'w0', status: 'N', requeueCounts: r2.requeueCounts });
  assert.equal(r3.inserted, false, `must enforce max ${SR_MAX_REQUEUE_PER_ITEM} requeues`);
});

test('v22.22.2: battle report includes sr_calibration_evidence and markdown section without CJK', () => {
  let state = createEmptySrCalibrationState();
  const baseMs = Date.parse('2026-12-29T01:00:00Z');
  for (let i = 0; i < SR_CALIBRATION_MIN_SAMPLES; i++) {
    state = recordSrTrialOutcome(state, {
      itemKey: `word_${i}`,
      status: i % 2 === 0 ? 'K' : 'V',
      latencyMs: 1400 + i * 50,
      nowMs: baseMs + i * 1000
    }).state;
  }
  const report = buildBattleReport({
    session: { id: 's-sr-1', mode: 'daily', startedAt: new Date(baseMs).toISOString(), endedAt: new Date(baseMs + 60_000).toISOString(), activeMs: 60_000 },
    attempts: [],
    srCalibrationState: state,
    appVersion: APP_VERSION
  });
  assert.ok(report.sr_calibration_evidence);
  assert.equal(report.sr_calibration_evidence.samples, SR_CALIBRATION_MIN_SAMPLES);
  const md = battleReportMarkdown(report);
  assert.ok(md.includes('## Successive Relearning & Calibration'));
  assert.equal(/[\u4e00-\u9fff]/.test(formatSrCalibrationLabel(report.sr_calibration_evidence)), false);
});

test('v22.22.2: 500-round deterministic fuzz verifies zero throws, idempotence, and 0 CJK labels', () => {
  const rand = mulberry32(0x22200001);
  let state = createEmptySrCalibrationState();
  const statuses = ['K', 'V', 'N'];
  for (let i = 0; i < 500; i++) {
    const status = statuses[Math.floor(rand() * 3)];
    const lat = rand() < 0.1 ? -50 : Math.floor(rand() * 12000);
    const out = recordSrTrialOutcome(state, {
      itemKey: `k${Math.floor(rand() * 25)}`,
      status,
      latencyMs: lat,
      skipped: rand() < 0.08,
      isRequeue: rand() < 0.2,
      nowMs: Date.parse('2026-12-20T00:00:00Z') + Math.floor(rand() * 10) * 86400_000
    });
    state = out.state;
    const n1 = normalizeSrCalibrationState(state);
    const n2 = normalizeSrCalibrationState(n1);
    assert.deepEqual(n1, n2, 'normalize must be idempotent');
    const summary = summarizeSrCalibration(n1);
    assert.ok(Number.isFinite(summary.bias) && summary.bias >= -1 && summary.bias <= 1);
    assert.ok(Number.isFinite(summary.brier) && summary.brier >= 0 && summary.brier <= 1);
    const label = formatSrCalibrationLabel(summary);
    assert.equal(/[\u4e00-\u9fff]/.test(label), false);
  }
});

test('v22.22.2: E2E .report-primary-actions 2-button contract and zero CJK in engine remain intact', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('yd-sr-cal-pill'));
  assert.ok(appSrc.includes('report-recap-actions'));
  const m = appSrc.match(/const primary=lines\(([\s\S]*?)\);\s*primary\.classList\.add\('report-primary-actions'\)/);
  assert.ok(m, 'must keep .report-primary-actions block');
  assert.equal((m[1].match(/\bbtn\(/g) || []).length, 2, 'must stay strictly 2 buttons');

  const engSrc = fs.readFileSync(new URL('../p2-sr-calibration-engine.mjs', import.meta.url), 'utf8');
  assert.equal(/[\u4e00-\u9fff]/.test(engSrc), false, 'engine must have zero CJK characters');
});
