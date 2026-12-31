import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.48.0 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.48\.0/);
  assert.match(swJs, /22\.48\.0/);
});

test('v22.48.0 pagehide stops local audio, speech playback, and revokes speechObjectUrl', () => {
  assert.match(appJs, /stopLocalAudio\(\); stopSpeech\(\); if \(speechObjectUrl\) \{ URL\.revokeObjectURL\(speechObjectUrl\); speechObjectUrl = null; \} clearGeminiAudioCache\(\); revokeComicTheaterImageUrls\(\);/);
});

test('v22.48.0 Pocket Radio modal supports Space play/pause and ArrowLeft/ArrowRight transport keys outside inputs', () => {
  assert.match(appJs, /radioOpen && !\/\^\(INPUT\|TEXTAREA\|SELECT\|BUTTON\)\$\/\.test\(document\.activeElement\?\.tagName \|\| ""\) && !document\.activeElement\?\.isContentEditable && \(e\.key === " " \|\| e\.key === "ArrowLeft" \|\| e\.key === "ArrowRight"\)/);
});

test('v22.48.0 Night Mode contrast sweep covers popover internals, diff tokens, HUD pills, and amber badges', () => {
  assert.match(stylesCss, /html\[data-theme="night"\] \.reading-popover-ipa/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.diff-tok-del/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.diff-tok-add/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.vocab-diff-hi/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.paper-mark-count-pill/);
});

test('v22.48.0 Pocket Radio subtitle lookup and 7-day phonics video pills enforce 44px touch targets', () => {
  assert.match(stylesCss, /\.radio-sub-lookup-btn,\s*\.phonics-7day-video-pill\s*\{[\s\S]{0,140}min-height:\s*44px;/);
});
