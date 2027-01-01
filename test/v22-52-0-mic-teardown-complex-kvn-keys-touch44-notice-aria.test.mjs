import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.52.0 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.52\.0/);
  assert.match(swJs, /22\.52\.0/);
});

test('v22.52.0 stopActiveRecording is invoked on both setPage and pagehide to release microphone cleanly', () => {
  assert.match(appJs, /try \{ stopActiveRecording\(\{ renderAfter: false \}\); stopLocalAudio\(\); stopSpeech\(\);/);
  assert.match(appJs, /function setPage\(which\)\{[^\n]*stopActiveRecording\(\{renderAfter:false\}\);/);
});

test('v22.52.0 Stage 7 Complex Sentences supports R audio replay and K/V/N keyboard rating outside inputs/overlays', () => {
  assert.match(appJs, /page === "complexLab"[\s\S]{0,180}\.complex-play-main:not\(:disabled\)/);
  assert.match(appJs, /\^\[kvnKVN\]\$[\s\S]{0,240}page === "complexLab"[\s\S]{0,220}\.complex-kvn-btn\.is-\$\{kvnCls\}:not\(:disabled\)/);
});

test('v22.52.0 option-btn, yd-range-btn & footer theme-toggle enforce 44px Apple HIG touch targets', () => {
  assert.match(stylesCss, /\.option-btn,\s*\.yd-range-btn,\s*\.footer \.theme-toggle\s*\{\s*min-height:\s*44px;\s*\}/);
});

test('v22.52.0 index.html #notice exposes static ARIA live region and Night Mode styles dock/grabber contrast', () => {
  assert.match(indexHtml, /<div id="notice" class="notice" role="status" aria-live="polite" aria-atomic="true" hidden><\/div>/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.yd-apple-grabber\s*\{/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.yd-music-dock-btn\s*\{/);
});
