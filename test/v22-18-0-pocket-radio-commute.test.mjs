import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  POCKET_RADIO_COMMUTE_VERSION,
  applyLockScreenMediaSessionMutex,
  clampMediaPositionState,
  applySafeMediaPositionState,
  encodePcmFloatToWav16,
  summarizePocketRadioCommuteEvidence
} from '../p2-pocket-radio-commute-engine.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

test('v22.18.0: Lock-screen MediaSession mutex cleanly separates track-skip vs seek handlers', () => {
  const calls = new Map();
  const mockNav = {
    audioSession: { type: 'ambient' },
    mediaSession: {
      setActionHandler(action, fn) { calls.set(action, fn); }
    }
  };
  const noop = () => {};

  const r1 = applyLockScreenMediaSessionMutex({
    mode: 'track',
    onPlay: noop,
    onPause: noop,
    onPrev: noop,
    onNext: noop,
    onSeekBack: noop,
    onSeekForward: noop,
    nav: mockNav
  });
  assert.equal(r1.applied, true);
  assert.equal(r1.mode, 'track');
  assert.equal(mockNav.audioSession.type, 'playback');
  assert.equal(typeof calls.get('previoustrack'), 'function');
  assert.equal(typeof calls.get('nexttrack'), 'function');
  assert.equal(calls.get('seekbackward'), null);
  assert.equal(calls.get('seekforward'), null);

  const r2 = applyLockScreenMediaSessionMutex({
    mode: 'seek',
    onPrev: noop,
    onNext: noop,
    onSeekBack: noop,
    onSeekForward: noop,
    nav: mockNav
  });
  assert.equal(r2.mode, 'seek');
  assert.equal(calls.get('previoustrack'), null);
  assert.equal(calls.get('nexttrack'), null);
  assert.equal(typeof calls.get('seekbackward'), 'function');
  assert.equal(typeof calls.get('seekforward'), 'function');
});

test('v22.18.0: clampMediaPositionState prevents MediaSession TypeError on invalid inputs', () => {
  assert.equal(clampMediaPositionState({ duration: NaN, position: 5, playbackRate: 1 }), null);
  assert.equal(clampMediaPositionState({ duration: 0, position: 0, playbackRate: 1 }), null);
  assert.equal(clampMediaPositionState({ duration: Infinity, position: 10, playbackRate: 1 }), null);

  const clamped = clampMediaPositionState({ duration: 120, position: 999, playbackRate: 0 });
  assert.deepEqual(clamped, { duration: 120, position: 120, playbackRate: 1 });

  let captured = null;
  const stats = { positionClamps: 0 };
  const ok = applySafeMediaPositionState({
    duration: 95.5,
    position: -4,
    playbackRate: 3.5,
    nav: { mediaSession: { setPositionState(s) { captured = s; } } },
    stats
  });
  assert.equal(ok, true);
  assert.deepEqual(captured, { duration: 95.5, position: 0, playbackRate: 2 });
  assert.equal(stats.positionClamps, 1);
});

test('v22.18.0: encodePcmFloatToWav16 produces valid 44-byte RIFF/WAVE PCM header and Int16 samples', () => {
  const samples = new Float32Array([0, 0.5, -0.5, 1.5, -1.5]);
  const wav = encodePcmFloatToWav16([samples], 24000);
  assert.equal(wav.byteLength, 44 + 5 * 2);
  const header = String.fromCharCode(...wav.slice(0, 4)) + String.fromCharCode(...wav.slice(8, 12));
  assert.equal(header, 'RIFFWAVE');
  const view = new DataView(wav.buffer);
  assert.equal(view.getUint16(20, true), 1); // PCM
  assert.equal(view.getUint16(22, true), 1); // mono
  assert.equal(view.getUint32(24, true), 24000);
  assert.equal(view.getInt16(44 + 6, true), 32767); // +1.5 clamped
  assert.equal(view.getInt16(44 + 8, true), -32768); // -1.5 clamped
});

test('v22.18.0: Battle Report & Markdown include Pocket Radio Commute Audio telemetry', () => {
  const report = buildBattleReport({
    session: { id: 'sess_radio_1', mode: 'journey', startedAt: '2026-12-29T06:00:00Z', endedAt: '2026-12-29T06:20:00Z', activeMs: 1200000 },
    attempts: [],
    items: [],
    pocketRadioCommuteStats: { lockScreenMode: 'track', commuteEqEnabled: true, modeSwitches: 2, commuteEqRenders: 3, positionClamps: 18 },
    appVersion: APP_VERSION
  });
  assert.ok(report.pocket_radio_commute_evidence);
  assert.equal(report.pocket_radio_commute_evidence.commuteEqRenders, 3);
  const md = battleReportMarkdown(report);
  assert.ok(md.includes('## Pocket Radio Commute Audio'));
  assert.ok(md.includes('Commute EQ'));
  assert.equal(summarizePocketRadioCommuteEvidence({}), null);
});

test('v22.18.0: 500-round seeded PRNG fuzz harness proves position clamping & WAV encoder stay bounded', () => {
  let seed = 2026122906;
  const nextRand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 500; i += 1) {
    const dur = nextRand() > 0.1 ? nextRand() * 600 + 0.1 : -1;
    const pos = (nextRand() - 0.2) * 700;
    const rate = nextRand() * 3;
    const c = clampMediaPositionState({ duration: dur, position: pos, playbackRate: rate });
    if (dur <= 0) {
      assert.equal(c, null);
    } else {
      assert.ok(c.position >= 0 && c.position <= c.duration);
      assert.ok(c.playbackRate >= 0.5 && c.playbackRate <= 2.0);
    }
  }
  const pcm = new Float32Array(64);
  for (let i = 0; i < 64; i += 1) pcm[i] = (nextRand() - 0.5) * 4;
  const wav = encodePcmFloatToWav16([pcm], 24000);
  assert.equal(wav.byteLength, 44 + 64 * 2);
});

test('v22.18.0: zero CJK, Day/Night CSS, sw.js precache & version lock', () => {
  const eng = fs.readFileSync(new URL('../p2-pocket-radio-commute-engine.mjs', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(/[\u4e00-\u9fff]/.test(eng), false, 'p2-pocket-radio-commute-engine.mjs must have 0 CJK');
  assert.equal(POCKET_RADIO_COMMUTE_VERSION, '22.18.0');
  assert.equal(APP_VERSION, '22.43.0');
  assert.equal(pkg.version, '22.43.0');
  assert.ok(sw.includes('english-cultivation-static-v22.43.0'));
  assert.ok(sw.includes("'./p2-pocket-radio-commute-engine.mjs'"));
  assert.ok(app.includes('./p2-pocket-radio-commute-engine.mjs'));
  assert.ok(app.includes('22.43.0'));
  assert.ok(css.includes('.yd-commute-eq-badge'));
  assert.ok(css.includes('html[data-theme="night"] .yd-commute-eq-badge'));
  assert.equal(css.includes('body[data-theme="night"]'), false);
});
