import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSilentHoldWavDataUri,
  createSilentHoldController,
  buildLockscreenArtworkDataUri,
  syncMusicAppMediaSession
} from '../p1-music-player-engine.mjs';

test('v20.8.31: createSilentHoldWavDataUri generates valid 2s PCM RIFF/WAVE base64 URI', () => {
  const uri = createSilentHoldWavDataUri();
  assert.ok(uri.startsWith('data:audio/wav;base64,'));
  const raw = Buffer.from(uri.slice('data:audio/wav;base64,'.length), 'base64');
  assert.equal(raw.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(raw.subarray(8, 12).toString('ascii'), 'WAVE');
  assert.equal(raw.subarray(36, 40).toString('ascii'), 'data');
  assert.ok(raw.length > 32000, '2s 8kHz 16-bit mono WAV should be >32KB');
});

test('v20.8.31: Single-Track Silent Hold keeps same <audio> alive on pause, track switch, and instant resume', () => {
  const ctrl = createSilentHoldController({ hardPauseTimeoutMs: 60000 });
  let playCalls = 0;
  let pauseCalls = 0;
  const fakeAudio = {
    src: 'blob:https://example.com/track-1',
    currentTime: 42.5,
    duration: 180,
    loop: false,
    muted: false,
    playbackRate: 1.0,
    play() { playCalls++; return Promise.resolve(); },
    pause() { pauseCalls++; }
  };

  // 1. Soft pause -> enters SILENT_HOLD without calling audio.pause() or muting
  ctrl.enterSilentHold(fakeAudio, { trackUrl: fakeAudio.src, resumeSec: 42.5, rate: 1.1, singleLoop: false });
  assert.equal(ctrl.getMode(), 'SILENT_HOLD');
  assert.equal(ctrl.isHolding(), true);
  assert.equal(pauseCalls, 0, 'Must NOT call audio.pause() during silent hold');
  assert.equal(fakeAudio.muted, false, 'Must NOT mute audio (WebKit strips NowPlaying)');
  assert.equal(fakeAudio.loop, true);
  assert.ok(fakeAudio.src.startsWith('data:audio/wav;base64,'));
  assert.equal(playCalls, 1);

  // 2. Resume -> restores original track URL & exact breakpoint timestamp
  const res = ctrl.exitSilentHoldAndResume(fakeAudio);
  assert.equal(res.restored, true);
  assert.equal(ctrl.getMode(), 'IDLE');
  assert.equal(fakeAudio.src, 'blob:https://example.com/track-1');
  assert.equal(fakeAudio.currentTime, 42.5);
  assert.equal(fakeAudio.loop, false);
  assert.equal(playCalls, 2);

  // 3. Synchronous track-switch hold inside audio.onended
  ctrl.holdDuringTrackSwitch(fakeAudio);
  assert.equal(ctrl.getMode(), 'TRACK_SWITCH_HOLD');
  assert.equal(ctrl.isHolding(), true);
  assert.ok(fakeAudio.src.startsWith('data:audio/wav;base64,'));
  assert.equal(playCalls, 3);

  // 4. Clean release
  ctrl.releaseHold();
  assert.equal(ctrl.getMode(), 'IDLE');
  assert.equal(ctrl.isHolding(), false);
});

test('v20.8.31: lockscreen SVG artwork & MediaSession sync are crash-safe', () => {
  const art = buildLockscreenArtworkDataUri('故事连播');
  assert.ok(art.startsWith('data:image/svg+xml;charset=utf-8,'));
  assert.ok(decodeURIComponent(art).includes('故事连播'));
  assert.equal(typeof syncMusicAppMediaSession({ title: 'Test', duration: 120, position: 15 }), 'boolean');
});
