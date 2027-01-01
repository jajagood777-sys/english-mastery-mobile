import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const p0Radio = fs.readFileSync(path.join(ROOT, 'p0-radio-storage-handover.mjs'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.52.0 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.52\.0/);
  assert.match(swJs, /22\.52\.0/);
});

test('v22.52.0 startRetrievalPauseCountdown self-clears on detached host and setPage cleans up pause timer & lexicon drawer', () => {
  assert.match(p0Radio, /if\s*\(!host\.isConnected\)\s*\{\s*clearRetrievalPauseCountdown\(\);\s*return;\s*\}/);
  assert.match(appJs, /function setPage\(which\)\{[\s\S]{0,120}clearRetrievalPauseCountdown\(\);/);
  assert.match(appJs, /function setPage\(which\)\{[\s\S]{0,400}if\(lexiconDrawerOpen\)\{[\s\S]{0,160}invalidateAiDictRequest\(\);lexiconDrawerOpen=false;\}/);
});

test('v22.52.0 raw dictation-input and companion-json-input enforce iOS autocorrect="off"', () => {
  const dictMatches = appJs.match(/className = 'dictation-input'[\s\S]{0,260}setAttribute\('autocorrect', 'off'\)/g) || [];
  assert.equal(dictMatches.length, 2, 'Both raw dictation-input controls must disable iOS autocorrect');
  assert.match(appJs, /ta\.className = 'companion-json-input';[\s\S]{0,220}ta\.setAttribute\('autocorrect', 'off'\);[\s\S]{0,80}ta\.autocapitalize = 'none';[\s\S]{0,80}ta\.spellcheck = false;/);
});

test('v22.52.0 reports filter chips expose live aria-pressed state', () => {
  assert.match(appJs, /yd-report-filter-chip[\s\S]{0,160}b\.setAttribute\('aria-pressed',reportsModeFilter===val\?'true':'false'\)/);
  assert.match(appJs, /x\.setAttribute\('aria-pressed',isAct\?'true':'false'\)/);
});

test('v22.52.0 Lexicon Drawer recent lookup chips and clear button enforce 44px Apple HIG touch targets', () => {
  assert.match(stylesCss, /\.yd-lexicon-recent-chip,\s*\.yd-lexicon-recent-clear\s*\{[\s\S]{0,160}min-height:\s*44px;/);
});
