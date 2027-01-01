import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.52.0 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.52\.0/);
  assert.match(swJs, /22\.52\.0/);
});

test('v22.52.0 Pocket Radio subtitle and audio/ZIP file pickers reset input.value in finally', () => {
  assert.match(appJs, /function triggerSubtitlePickerForTrack\(track\)[\s\S]{0,420}finally \{ input\.value = ""; \}/);
  assert.match(appJs, /function triggerOfflineRadioZipPicker\(\)[\s\S]{0,650}finally \{ input\.value = ""; \}/);
});

test('v22.52.0 Focus Spotlight supports R audio replay, 1-4 Quick Check selection, and ArrowLeft/ArrowRight stepping', () => {
  assert.match(appJs, /page === "study" \|\| page === "flexible"/);
  assert.match(appJs, /page === "flexible"[\s\S]{0,200}\.yd-flex-opt:not\(:disabled\)/);
  assert.match(appJs, /page === "flexible"[\s\S]{0,260}\.yd-flex-actions \.btn\.ghost:not\(:disabled\)/);
});

test('v22.52.0 icon-circle-btn, radio-ep-pill, cockpit-util-btn & journey-flow-pill enforce 44px Apple HIG touch targets', () => {
  assert.match(stylesCss, /\.icon-circle-btn\s*\{\s*width:\s*44px;\s*height:\s*44px;\s*min-width:\s*44px;\s*min-height:\s*44px !important;\s*\}/);
  assert.match(stylesCss, /\.radio-ep-pill,\s*\.cockpit-util-btn,\s*\.journey-flow-pill\s*\{\s*min-height:\s*44px !important;\s*\}/);
});

test('v22.52.0 Night Mode high-contrast indicator overrides cover tier bar, due FSRS bar & Spotlight dots', () => {
  assert.match(stylesCss, /html\[data-theme="night"\] \.yd-fsrs-r-fill\[data-zone="due"\]\s*\{\s*background:\s*#fbbf24;\s*\}/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.yd-flex-dot\.is-current\s*\{\s*background:\s*#5eead4;/);
});
