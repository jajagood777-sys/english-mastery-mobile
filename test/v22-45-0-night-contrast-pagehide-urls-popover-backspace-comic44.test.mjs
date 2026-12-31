import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.45.0 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.45\.0/);
  assert.match(swJs, /22\.45\.0/);
});

test('v22.45.0 pagehide revokes both geminiAudioCache and comicTheaterImageUrlCache ObjectURLs', () => {
  assert.match(appJs, /function revokeComicTheaterImageUrls\(\)\s*\{\s*for \(const k of Object\.keys\(comicTheaterImageUrlCache\)\)/);
  assert.match(appJs, /multiTabSyncGuard\.handlePageHide\(\);\s*try \{ clearGeminiAudioCache\(\); revokeComicTheaterImageUrls\(\); \} catch \{\}/);
});

test('v22.45.0 reading word popover supports Backspace stack-back navigation outside text inputs', () => {
  assert.match(appJs, /e\.key === "Backspace" && readingPopoverState\?\.lookupStack\?\.length && !\/\^\(INPUT\|TEXTAREA\|SELECT\)\$\/\.test\(document\.activeElement\?\.tagName \|\| ""\)/);
});

test('v22.45.0 Night Mode WCAG AA overrides cover popover, dict mini-links, harvest chips, and C-Test input/status', () => {
  assert.match(stylesCss, /html\[data-theme="night"\] \.reading-word-popover/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.reading-dict-mini-link/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.harvest-chip\.is-promote/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.stream-ab-ctest-input/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.stream-ab-ctest-status\.is-ok/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.stream-ab-ctest-status\.is-miss/);
});

test('v22.45.0 Comic Theater panel pills, hint ladder, and re-echo toggle enforce 44px touch targets', () => {
  assert.match(stylesCss, /\.comic-panel-pill,\s*\.comic-ladder-btn,\s*\.comic-reecho-btn\s*\{[\s\S]{0,160}min-height:\s*44px;/);
});
