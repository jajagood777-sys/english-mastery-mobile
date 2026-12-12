import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  shouldWatchdogYieldToActivePlayback,
  computeSafeWatchdogMs,
  syncNativeLoopAndAudioSession,
} from '../p1-radio-lockscreen-cleanui.mjs';
import { APP_VERSION } from '../core.mjs';

test('v20.8.49 watchdog yields to actively playing long sleep audio and never kills mid-track', () => {
  assert.equal(APP_VERSION, '20.8.49');
  assert.equal(shouldWatchdogYieldToActivePlayback({ paused: false, ended: false, readyState: 4, currentTime: 720, duration: 1800 }), true);
  assert.equal(shouldWatchdogYieldToActivePlayback({ paused: true, ended: false, readyState: 4, currentTime: 100, duration: 1800 }), false);
  assert.equal(shouldWatchdogYieldToActivePlayback({ paused: false, ended: true, readyState: 4, currentTime: 1800, duration: 1800 }), false);
  assert.equal(shouldWatchdogYieldToActivePlayback({ paused: false, ended: false, readyState: 4, currentTime: 1799, duration: 1800 }), false);
  assert.equal(computeSafeWatchdogMs(600000, 1800), 1980000);
  assert.equal(computeSafeWatchdogMs(600000, 120), 600000);
});

test('v20.8.49 syncNativeLoopAndAudioSession toggles native hardware audio.loop cleanly', () => {
  const fakeAudio = { loop: false };
  syncNativeLoopAndAudioSession(fakeAudio, { singleLoop: true });
  assert.equal(fakeAudio.loop, true);
  syncNativeLoopAndAudioSession(fakeAudio, { singleLoop: false });
  assert.equal(fakeAudio.loop, false);
});

test('v20.8.49 app.js wires prewarmed next track, MP3 upload banner in speeches, and clean more drawer', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes("from './p1-radio-lockscreen-cleanui.mjs'"));
  assert.ok(appSrc.includes('shouldWatchdogYieldToActivePlayback'));
  assert.ok(appSrc.includes('radioPrewarmedNext'));
  assert.ok(appSrc.includes('createMp3UploadBanner'));
  assert.ok(appSrc.includes('createCleanMoreDrawer'));
});
