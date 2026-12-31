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

test('v22.48.0 Smart Vocab supports 1-4 keyboard shortcuts for fast option selection outside inputs/overlays', () => {
  assert.match(appJs, /\/\^\[1-4\]\$\/\.test\(e\.key\) && !e\.metaKey && !e\.ctrlKey && !e\.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "vocab"/);
});

test('v22.48.0 pagehide clears active toastTimer alongside stage timers', () => {
  assert.match(appJs, /clearAllStageTimers\(\); if \(toastTimer\) \{ clearTimeout\(toastTimer\); toastTimer = null; \}/);
});

test('v22.48.0 YouGlish link enforces 44px touch target and Night Mode contrast for YouGlish & Skeleton helper', () => {
  assert.match(stylesCss, /\.p1-youglish-link\s*\{[\s\S]{0,80}min-height:\s*44px;/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.p1-youglish-link\s*\{\s*color:\s*#5eead4;/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.p1-skeleton-helper/);
});

test('v22.48.0 floating drawers and popovers lock scroll with overscroll-behavior: contain', () => {
  assert.match(stylesCss, /\.pocket-radio-panel,\s*\.lexicon-drawer-panel,\s*\.reading-word-popover,\s*\.switch-dialog\s*\{[\s\S]{0,120}overscroll-behavior:\s*contain;/);
});
