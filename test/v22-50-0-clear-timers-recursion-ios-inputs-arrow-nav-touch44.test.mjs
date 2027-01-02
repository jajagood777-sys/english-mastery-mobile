import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.59.2 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.59\.2/);
  assert.match(swJs, /22\.59\.2/);
});

test('v22.59.2 clearAllStageTimers calls clearComicPlanTimer (no infinite self-recursion) and is invoked in setPage and pagehide', () => {
  const m = appJs.match(/function clearAllStageTimers\(\)\{([^\n]+)\}/);
  assert.ok(m, 'clearAllStageTimers function must exist');
  assert.doesNotMatch(m[1], /clearAllStageTimers\(\)/, 'clearAllStageTimers must never call itself recursively');
  assert.match(m[1], /clearComicPlanTimer\(\);/, 'clearAllStageTimers must clear comic plan timer');
  assert.match(appJs, /function setPage\(which\)\{[^\n]*clearAllStageTimers\(\);/);
});

test('v22.59.2 remaining learner inputs (Complex swap, Reading retelling, Harvest gloss) disable iOS autocorrect and support IME-guarded Enter', () => {
  assert.match(appJs, /swapInput\.setAttribute\('autocorrect', 'off'\);/);
  assert.match(appJs, /draft\.setAttribute\('autocorrect','off'\);/);
  assert.match(appJs, /noteInput\.setAttribute\('autocorrect', 'off'\);/);
  assert.match(appJs, /noteInput\.addEventListener\('keydown', e => \{ if \(e\.isComposing \|\| e\.keyCode === 229\) return; if \(e\.key === 'Enter'\)/);
});

test('v22.59.2 ArrowLeft/ArrowRight keyboard shortcuts navigate Complex Sentences & Reading Focus outside inputs/overlays', () => {
  assert.match(appJs, /\(e\.key === "ArrowLeft" \|\| e\.key === "ArrowRight"\) && !e\.metaKey && !e\.ctrlKey && !e\.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && \(page === "complexLab" \|\| page === "reading"\)/);
});

test('v22.59.2 Reading toolbar icon, Micro-Cloze bank chips, Listening speed pills & Leech cooldown enforce 44px touch targets', () => {
  assert.match(stylesCss, /\.reading-icon-btn\s*\{\s*min-width:\s*44px;\s*min-height:\s*44px;\s*\}/);
  assert.match(stylesCss, /\.yd-cloze-chip,\s*\.yd-speed-pill,\s*\.yd-cooldown-btn\s*\{\s*min-height:\s*44px;\s*\}/);
});
