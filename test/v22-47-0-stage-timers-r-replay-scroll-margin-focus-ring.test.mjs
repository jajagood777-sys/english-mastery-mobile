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

test('v22.59.2 clearAllStageTimers stops speech432Timer & all stage timers in both setPage and pagehide', () => {
  assert.match(appJs, /function clearAllStageTimers\(\)\{if\(speech432Timer\)\{clearInterval\(speech432Timer\);speech432Timer=null;\}speech432Running=false;/);
  const calls = appJs.match(/clearAllStageTimers\(\);/g) || [];
  assert.ok(calls.length >= 2, 'clearAllStageTimers must be called in both setPage and pagehide');
});

test('v22.59.2 universal R keyboard shortcut replays primary audio on vocab/spelling/practice/study outside inputs', () => {
  assert.match(appJs, /\(e\.key === "r" \|\| e\.key === "R"\) && !e\.metaKey && !e\.ctrlKey && !e\.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState/);
});

test('v22.59.2 sticky-header safe scroll-margin-top applied to reading paragraphs and study cards', () => {
  assert.match(stylesCss, /\.reading-para,[\s\S]{0,120}scroll-margin-top:\s*calc\(78px \+ env\(safe-area-inset-top\)\);/);
});

test('v22.59.2 dual-theme focus-visible rings applied to interactive study chips and pills', () => {
  assert.match(stylesCss, /\.harvest-chip:focus-visible,[\s\S]{0,360}outline:\s*2px solid var\(--accent,\s*#0f766e\);/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.harvest-chip:focus-visible,[\s\S]{0,600}outline-color:\s*#5eead4;/);
});
