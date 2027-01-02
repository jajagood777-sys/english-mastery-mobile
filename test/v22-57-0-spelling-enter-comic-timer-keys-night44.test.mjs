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

test('v22.59.2 Comic Theater clears existing planning timer before spawning a new interval', () => {
  assert.match(appJs, /render\(\);\s*clearComicPlanTimer\(\);\s*comicTheaterPlanTimer = setInterval/);
});

test('v22.59.2 Spelling Forge supports post-grade Enter keyboard advance and iOS enterKeyHint=done', () => {
  assert.match(appJs, /e\.key === "Enter"[\s\S]{0,140}page === "spelling"[\s\S]{0,200}!document\.querySelector\("#app \.answer-input"\)/);
  assert.match(appJs, /input\.spellcheck=false;input\.enterKeyHint='done';/);
});

test('v22.59.2 Comic Theater supports 1-4 panel quadrant zoom and H hint-ladder keyboard shortcuts', () => {
  assert.match(appJs, /\/\^\[1-4\]\$\/\.test\(e\.key\)[\s\S]{0,140}page === "comicTheater"[\s\S]{0,200}data-comic-panel-pill=/);
  assert.match(appJs, /\(e\.key === "h" \|\| e\.key === "H"\)[\s\S]{0,140}page === "comicTheater"[\s\S]{0,200}data-comic-hint-ladder/);
});

test('v22.59.2 Comic Theater interactive pills enforce 44px touch targets and Spelling clue box gets Night Mode contrast', () => {
  assert.match(stylesCss, /\[data-comic-panel-pill\],[\s\S]{0,120}min-height:\s*44px;\s*touch-action:\s*manipulation;/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.spelling-clue-box\s*\{[\s\S]{0,140}color:\s*#f1f5f9;/);
});
