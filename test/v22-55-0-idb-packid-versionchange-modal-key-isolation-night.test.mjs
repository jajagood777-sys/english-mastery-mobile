import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pickNewerStateSnapshot } from '../state-mirror.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const stateMirror = fs.readFileSync(path.join(ROOT, 'state-mirror.mjs'), 'utf8');
const recordingsJs = fs.readFileSync(path.join(ROOT, 'recordings.mjs'), 'utf8');

test('v22.59.2 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.59\.2/);
  assert.match(swJs, /22\.59\.2/);
});

test('v22.59.2 pickNewerStateSnapshot protects freshly imported schema v2.0 dailyPack.pack_id from IDB overwrite', () => {
  const freshLocal = {
    stateRevision: 1,
    dailyPack: { pack_id: 'EN-DAILY-20270102-R200' },
    attempts: []
  };
  const olderIdb = {
    stateRevision: 1,
    dailyJourney: { id: 'old-journey-20270101', vocabularyIndex: 12 },
    attempts: [{ id: 'a1' }, { id: 'a2' }]
  };
  assert.equal(pickNewerStateSnapshot(freshLocal, olderIdb), 'local');
});

test('v22.59.2 state-mirror.mjs and recordings.mjs attach onversionchange handlers to avoid multi-tab IDB blocking', () => {
  assert.match(stateMirror, /db\.onversionchange = \(\) => \{ try \{ db\.close\(\); \} catch \{\} \};/);
  assert.match(recordingsJs, /d\.onversionchange=\(\) =>|d\.onversionchange=\(\)=>\{try\{d\.close\(\);\}catch\{\}\};/);
});

test('v22.59.2 global document and window keydown listeners isolate study shortcuts when .switch-backdrop modal is open', () => {
  assert.match(appJs, /const hasOpenModalDialog = \(\) => Boolean\(document\.querySelector\("\.switch-backdrop"\)\);/);
  assert.match(appJs, /else if \(hasOpenModalDialog\(\)\) \{ return; \}/);
  assert.match(appJs, /if \(document\.querySelector\("\.switch-backdrop"\)\) return;/);
});

test('v22.59.2 bindModalDismiss stops Escape propagation and auto-focuses first modal control', () => {
  assert.match(appJs, /if\(e\.key==='Escape'\)\{e\.preventDefault\(\);e\.stopPropagation\(\);close\(\);\}/);
  assert.match(appJs, /queueMicrotask\(\(\)=>\{const first=backdrop\.querySelector/);
});

test('v22.59.2 modal dialogs enforce 44px touch targets and Night Mode obsidian scrim/surface styling', () => {
  assert.match(stylesCss, /\.switch-dialog \.btn\s*\{[\s\S]{0,80}min-height:\s*44px;\s*touch-action:\s*manipulation;/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.switch-backdrop\s*\{/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.switch-dialog\s*\{[\s\S]{0,160}color:\s*#f1f5f9;/);
});
