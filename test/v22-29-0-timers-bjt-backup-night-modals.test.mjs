import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const coreMjs = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('v22.45.0: version bumped to 22.45.0 across package.json, core.mjs, and sw.js', () => {
  assert.equal(pkg.version, '22.45.0');
  assert.match(coreMjs, /APP_VERSION\s*=\s*['"]22\.45\.0['"]/);
  assert.match(swJs, /22\.45\.0/);
});

test('v22.45.0 Fix #1: setPage and pagehide clean up speech, vocab fast-flow, companion micro, and stage-gate timers', () => {
  const setPageBlock = appJs.match(/function setPage\([^\)]*\)\{[\s\S]*?\n\}/);
  assert.ok(setPageBlock, 'setPage must exist');
  const sp = setPageBlock[0];
  assert.match(sp, /companionMicroTimerRunning\s*=\s*false/, 'setPage must reset companionMicroTimerRunning');
  assert.match(sp, /stageGateRestTimer/, 'setPage must clear stageGateRestTimer');
  assert.match(sp, /clearVocabFastAdvance\(\)/, 'setPage must clear vocabFastAdvanceTimer when leaving vocabulary');
  assert.match(sp, /stopSpeech432Countdown\(\)/, 'setPage must stop speech432Timer when leaving speech');
  assert.match(sp, /speechPlanTimer/, 'setPage must clear speechPlanTimer when leaving speech');
  assert.doesNotMatch(sp, /startViewTransition/, 'setPage must NEVER use startViewTransition');

  const pagehideLine = appJs.match(/window\.addEventListener\('pagehide',\(\)=>\{\/\* pagehide-v19-resume \*\/[^\n]+/);
  assert.ok(pagehideLine, 'pagehide listener must exist');
  assert.match(pagehideLine[0], /stopSpeech432Countdown\(\)/);
  assert.match(pagehideLine[0], /clearVocabFastAdvance\(\)/);
  assert.match(pagehideLine[0], /companionMicroTimerRunning\s*=\s*false/);
});

test('v22.45.0 Fix #2: inputStudyZip resets x.value on oversized file and backups use shanghaiDateStamp()', () => {
  const zipFn = appJs.match(/function inputStudyZip\(\)\{[^\n]+\}/);
  assert.ok(zipFn, 'inputStudyZip must exist');
  assert.match(zipFn[0], /Keep it under 100 MB\."\);x\.value='';return;/, 'inputStudyZip must clear x.value on oversized file');

  const exportJsonBlock = appJs.match(/function exportBackup\(\)\{[\s\S]*?\n\}/);
  assert.ok(exportJsonBlock, 'exportBackup must exist');
  assert.match(exportJsonBlock[0], /english-mastery-backup-'\+shanghaiDateStamp\(\)\+'\.json'/);

  const exportGzipBlock = appJs.match(/async function exportGzipBackup\(\)\{[\s\S]*?\n\}/);
  assert.ok(exportGzipBlock, 'exportGzipBackup must exist');
  assert.match(exportGzipBlock[0], /english-mastery-backup-'\+shanghaiDateStamp\(\)\+ext/);
});

test('v22.45.0 Fix #3: night-mode parity for Pure Paper, Journey Flow Ribbon pills, Reading Dict Jump & Harvest Quiz', () => {
  assert.match(stylesCss, /html\[data-theme="night"\]\s+body\.pure-book-mode\s+#reading-article\b/);
  assert.match(stylesCss, /html\[data-theme="night"\]\s+\.journey-flow-ribbon\.compact-cockpit-ribbon\s+\.journey-flow-pill\b/);
  assert.match(stylesCss, /html\[data-theme="night"\]\s+\.reading-dict-jump-group\b/);
  assert.match(stylesCss, /html\[data-theme="night"\]\s+\.harvest-choice-btn\.is-correct\b/);
  assert.match(stylesCss, /html\[data-theme="night"\]\s+\.harvest-choice-btn\.is-wrong\b/);
});

test('v22.45.0 UX #4: bindModalDismiss supports Escape & backdrop tap-to-dismiss; Reports shows archive summary', () => {
  assert.match(appJs, /function bindModalDismiss\(backdrop\)/);
  assert.match(appJs, /document\.removeEventListener\('keydown',onEsc\)/);
  assert.match(appJs, /e\.target===backdrop/);
  assert.match(appJs, /function showCardDialog\(item\)[^\n]*bindModalDismiss\(backdrop\)/);
  assert.match(appJs, /function showEditDialog\(item\)[^\n]*bindModalDismiss\(backdrop\)/);
  assert.match(appJs, /yd-reports-summary/);
});
