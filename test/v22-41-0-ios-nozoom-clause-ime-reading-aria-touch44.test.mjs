import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const rrcMjs = fs.readFileSync(path.join(rootDir, 'p1-reading-radio-complex.mjs'), 'utf8');
const stylesCss = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(rootDir, 'app.js'), 'utf8');

test('v22.45.0: 3-step complex clause builder sets iOS autocorrect="off" and IME-guarded Enter flow', () => {
  assert.match(rrcMjs, /subIn\.autocorrect = 'off';\s*subIn\.setAttribute\('autocorrect', 'off'\);/);
  assert.match(rrcMjs, /mainIn\.autocorrect = 'off';\s*mainIn\.setAttribute\('autocorrect', 'off'\);/);
  assert.match(rrcMjs, /subIn\.addEventListener\('keydown', \(e\) => \{ if \(e\.isComposing \|\| e\.keyCode === 229\) return; if \(e\.key === 'Enter'\) \{ e\.preventDefault\(\); mainIn\.focus\(\); \} \}\);/);
  assert.match(rrcMjs, /mainIn\.addEventListener\('keydown', \(e\) => \{ if \(e\.isComposing \|\| e\.keyCode === 229\) return; if \(e\.key === 'Enter'\) \{ e\.preventDefault\(\); applyBtn\.click\(\); \} \}\);/);
});

test('v22.45.0: remaining mobile text inputs enforce 16px font-size to prevent iOS Safari auto-zoom', () => {
  assert.match(stylesCss, /\.radio-playlist-search\s*\{[^}]*min-height:\s*44px;[^}]*font-size:\s*16px;/);
  assert.match(stylesCss, /\.complex-swap-input\s*\{[^}]*font-size:\s*16px;/);
  assert.match(stylesCss, /\.dictation-input\s*\{[^}]*min-height:\s*44px;[^}]*font-size:\s*16px;/);
});

test('v22.45.0: remaining radio, chunk-arena, and comic-theater pills meet Apple HIG 44px touch targets', () => {
  assert.match(stylesCss, /\.radio-dl-actions\s+\.btn\s*\{[^}]*min-height:\s*44px;/);
  assert.match(stylesCss, /\.yd-music-mode-pill\s*\{[^}]*min-height:\s*44px;/);
  assert.match(stylesCss, /\.cc-blank-pill\s*\{\s*min-height:\s*44px;/);
  assert.match(stylesCss, /\.comic-theater-connector-pill\s*\{[^}]*min-height:\s*44px;/);
});

test('v22.45.0: Reading typography selector buttons expose aria-pressed accessibility state', () => {
  assert.match(appJs, /fBtn\.setAttribute\('aria-pressed',String\(rPrefs\.fontFamily===f\.id\)\);/);
  assert.match(appJs, /szBtn\.setAttribute\('aria-pressed',String\(rPrefs\.fontSize===sz\.id\)\);/);
});
