import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import { createAudioLeveler } from '../audio-leveler.mjs';
import { renderComicTheaterMarkup } from '../p2-comic-theater.mjs';

test('v22.10.1 Track 2: audio-leveler resumes AudioContext from iOS Safari interrupted state', async () => {
  const prevWin = globalThis.window;
  let resumeCalls = 0;

  class FakeAudioContext {
    constructor() {
      this.state = 'interrupted';
      this.currentTime = 0.5;
      this.destination = { id: 'dest' };
    }
    async resume() {
      resumeCalls++;
      this.state = 'running';
    }
    createGain() {
      return {
        gain: { value: 1, cancelScheduledValues() {}, setValueAtTime() {} },
        connect() {},
      };
    }
    createDynamicsCompressor() {
      return {
        threshold: { value: 0 },
        knee: { value: 0 },
        ratio: { value: 0 },
        attack: { value: 0 },
        release: { value: 0 },
        connect() {},
      };
    }
    createMediaElementSource() {
      return { connect() {} };
    }
    async decodeAudioData() {
      const data = new Float32Array(2048).fill(0.14);
      return { numberOfChannels: 1, length: data.length, getChannelData: () => data };
    }
  }

  try {
    globalThis.window = { AudioContext: FakeAudioContext };
    const leveler = createAudioLeveler();
    const res = await leveler.levelForBlob(
      { id: 'el-ios' },
      { size: 512, type: 'audio/mpeg', arrayBuffer: async () => new ArrayBuffer(128) },
      'k-ios-int'
    );
    assert.equal(resumeCalls, 1, 'must call resume() when state is interrupted, not only suspended');
    assert.equal(res.applied, true);
  } finally {
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});

test('v22.10.1 Track 2: preservesPitch, audioSession feature check & mediaSession track handlers wired', () => {
  const appJs = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const clipsJs = readFileSync(new URL('../speech-clips.mjs', import.meta.url), 'utf8');
  assert.match(appJs, /preservesPitch\s*=\s*true/);
  assert.match(clipsJs, /preservesPitch\s*=\s*true/);
  assert.match(clipsJs, /navigator\.audioSession\s*&&\s*'type'\s+in\s+navigator\.audioSession/);
  assert.match(appJs, /setActionHandler\('previoustrack'/);
  assert.match(appJs, /setActionHandler\('nexttrack'/);
});

test('v22.10.1 Track 10: index.html includes no-referrer and hardened CSP', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<meta\s+name="referrer"\s+content="no-referrer">/);
  assert.match(html, /<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]*default-src 'self'[^"]*img-src 'self' data: blob:[^"]*media-src 'self' blob:[^"]*form-action 'self'[^"]*">/);
});

test('v22.10.1 Tracks 5/7/9: lazy comic image, content-visibility, touch-action pan-y & night comic dimming', () => {
  const html = renderComicTheaterMarkup({
    prompt: { id: 'ct-lazy', mode: 'missing_panel', title: 'Test' },
    imageUrl: 'blob:https://yandao.local/comic.webp',
  });
  assert.match(html, /loading="lazy"\s+decoding="async"/);

  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /content-visibility:\s*auto/);
  assert.match(css, /contain-intrinsic-size:\s*auto\s+72px/);
  assert.match(css, /touch-action:\s*pan-y/);
  assert.match(css, /\.comic-theater-img\s*\{\s*filter:\s*brightness\(0\.84\)\s*contrast\(1\.06\)/);
  assert.equal(APP_VERSION, '22.10.1');
});
