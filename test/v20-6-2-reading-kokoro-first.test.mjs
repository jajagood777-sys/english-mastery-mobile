import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';

test('v22.4.5 bumps APP_VERSION and sw.js cache to 22.4.5', () => {
  assert.equal(APP_VERSION, '22.4.5');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /english-cultivation-static-v22\.4\.5/);
});

test('v22.4.5 P0: speakWithGeminiOrFallback prefers bundled offline Kokoro MP3 clips before calling Cloud TTS', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /speakWithGeminiOrFallback\(text,\{segments=null,silentFallback=false,forceCloud=false\}=\{\}\)/);
  assert.match(app, /hasLocalSpeechClip\(segList\[0\],'af_heart'\)/);
  assert.match(app, /🎧 Pack Offline Voice · 0 Cost/);
});
