import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  SHADOWING_MICROLOOP_VERSION,
  applyPitchSafePlaybackRate,
  resolveMicroLoopBounds,
  attachSubtitleHoldMicroLoop,
  computeFrameRms,
  rmsToDb,
  createAdaptiveNoiseFloorTracker,
  summarizeShadowingMicroLoopEvidence
} from '../p2-shadowing-microloop-engine.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

test('v22.17.0: applyPitchSafePlaybackRate sets preservesPitch & clamps rate safely', () => {
  const mockAudio = { playbackRate: 1.0, preservesPitch: false, webkitPreservesPitch: false };
  assert.equal(applyPitchSafePlaybackRate(mockAudio, 0.8), true);
  assert.equal(mockAudio.playbackRate, 0.8);
  assert.equal(mockAudio.preservesPitch, true);
  assert.equal(mockAudio.webkitPreservesPitch, true);

  applyPitchSafePlaybackRate(mockAudio, 0.1);
  assert.equal(mockAudio.playbackRate, 0.5);
});

test('v22.17.0: Stage 6 hold-to-loop engages 0.8x preservesPitch on hold and restores rate on release', async () => {
  const listeners = new Map();
  const rowEl = {
    classList: {
      set: new Set(),
      add(c) { this.set.add(c); },
      remove(c) { this.set.delete(c); },
      has(c) { return this.set.has(c); }
    },
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type) { listeners.delete(type); }
  };
  const audioListeners = new Map();
  const audioEl = {
    duration: 30,
    currentTime: 0,
    playbackRate: 1.1,
    preservesPitch: false,
    paused: true,
    play() { this.paused = false; return Promise.resolve(); },
    addEventListener(type, fn) { audioListeners.set(type, fn); },
    removeEventListener(type) { audioListeners.delete(type); }
  };
  const stats = { microLoopCount: 0, slowLoops08x: 0, totalHoldMs: 0 };
  const handle = attachSubtitleHoldMicroLoop({
    rowEl,
    audioEl,
    seg: { startSec: 5.0, endSec: 8.0 },
    holdThresholdMs: 120,
    stats
  });

  listeners.get('pointerdown')({ button: 0 });
  await new Promise(r => setTimeout(r, 160));
  assert.equal(audioEl.playbackRate, 0.8);
  assert.equal(audioEl.preservesPitch, true);
  assert.equal(rowEl.classList.has('is-microlooping'), true);

  // Trigger boundary wrap at endSec
  audioEl.currentTime = 7.98;
  audioListeners.get('timeupdate')();
  assert.equal(audioEl.currentTime, 5.0);

  // Release restores 1.1x and records telemetry
  listeners.get('pointerup')();
  assert.equal(audioEl.playbackRate, 1.1);
  assert.equal(rowEl.classList.has('is-microlooping'), false);
  assert.equal(stats.microLoopCount, 1);
  assert.equal(stats.slowLoops08x, 1);
  handle.detach();
});

test('v22.17.0: Adaptive-noise-floor RMS VAD detects speech onset and triggers silence-gated auto-echo stop', () => {
  const tracker = createAdaptiveNoiseFloorTracker({ minSpeechMs: 300, silenceAutoStopMs: 600 });
  // Quiet background frames
  for (let i = 0; i < 6; i += 1) {
    const r = tracker.push(0.005, 50);
    assert.equal(r.speaking, false);
    assert.equal(r.shouldAutoEchoStop, false);
  }
  // Voiced speech frames (400ms)
  for (let i = 0; i < 8; i += 1) {
    const r = tracker.push(new Float32Array([0.18, -0.22, 0.15, -0.19]), 50);
    assert.equal(r.speaking, true);
    assert.equal(r.shouldAutoEchoStop, false);
  }
  // Trailing silence (600ms -> triggers auto-echo stop)
  let stopped = false;
  for (let i = 0; i < 12; i += 1) {
    const r = tracker.push(0.004, 50);
    if (r.shouldAutoEchoStop) stopped = true;
  }
  assert.equal(stopped, true);
  const sum = tracker.getSummary();
  assert.ok(sum.voicedRatioPct > 20 && sum.voicedRatioPct < 60);
  assert.ok(sum.envelope.length > 0);
  assert.ok(rmsToDb(computeFrameRms([0.2, -0.2])) > -20);
});

test('v22.17.0: Battle Report & Markdown include Listening & Shadowing Micro-Loop telemetry', () => {
  const report = buildBattleReport({
    session: { id: 'sess_shad_1', mode: 'journey', startedAt: '2026-12-29T05:00:00Z', endedAt: '2026-12-29T05:25:00Z', activeMs: 1500000 },
    attempts: [],
    items: [],
    shadowingMicroLoopStats: { microLoopCount: 4, slowLoops08x: 4, totalHoldMs: 9200, voicedRatioPct: 68, avgRmsDb: -18.4 },
    appVersion: APP_VERSION
  });
  assert.ok(report.shadowing_microloop_evidence);
  assert.equal(report.shadowing_microloop_evidence.microLoopCount, 4);
  assert.equal(report.shadowing_microloop_evidence.avgHoldMs, 2300);
  const md = battleReportMarkdown(report);
  assert.ok(md.includes('## Listening & Shadowing Micro-Loop'));
  assert.ok(md.includes('0.8x'));
  assert.equal(summarizeShadowingMicroLoopEvidence({}), null);
});

test('v22.17.0: 500-frame seeded PRNG fuzz harness proves RMS tracker & bounds stay finite', () => {
  let seed = 2026122905;
  const nextRand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const tracker = createAdaptiveNoiseFloorTracker();
  for (let i = 0; i < 500; i += 1) {
    const val = nextRand() > 0.55 ? nextRand() * 0.45 : nextRand() * 0.01;
    const out = tracker.push(val, 25 + nextRand() * 60);
    assert.ok(Number.isFinite(out.rms) && out.rms >= 0 && out.rms <= 1);
    assert.ok(Number.isFinite(out.noiseFloor) && out.noiseFloor >= 0);
    const b = resolveMicroLoopBounds({ startSec: nextRand() * 40, endSec: nextRand() * 45 }, 50);
    assert.ok(b.endSec >= b.startSec);
  }
});

test('v22.17.0: zero CJK, Day/Night CSS, content-visibility, sw.js precache & version lock', () => {
  const eng = fs.readFileSync(new URL('../p2-shadowing-microloop-engine.mjs', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(/[\u4e00-\u9fff]/.test(eng), false, 'p2-shadowing-microloop-engine.mjs must have 0 CJK');
  assert.equal(SHADOWING_MICROLOOP_VERSION, '22.17.0');
  assert.equal(APP_VERSION, '22.59.2');
  assert.equal(pkg.version, '22.59.2');
  assert.ok(sw.includes('english-cultivation-static-v22.59.2'));
  assert.ok(sw.includes("'./p2-shadowing-microloop-engine.mjs'"));
  assert.ok(app.includes('./p2-shadowing-microloop-engine.mjs'));
  assert.ok(app.includes('22.59.2'));
  assert.ok(css.includes('.radio-sub-line.is-microlooping'));
  assert.ok(css.includes('html[data-theme="night"] .radio-sub-line.is-microlooping'));
  assert.ok(css.includes('.yd-prosody-canvas'));
  assert.ok(css.includes('content-visibility: auto'));
  assert.equal(css.includes('body[data-theme="night"]'), false);
});
