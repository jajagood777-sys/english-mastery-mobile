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

test('v22.59.2 multiTabSyncGuard.onRemoteUpdate uses STORE and syncs lastPersistedRaw without STORAGE_KEY ReferenceError', () => {
  assert.doesNotMatch(appJs, /\bSTORAGE_KEY\b/);
  assert.match(appJs, /onRemoteUpdate:\s*\(\)\s*=>\s*\{[\s\S]{0,260}localStorage\.getItem\(STORE\);[\s\S]{0,160}fresh !== lastPersistedRaw[\s\S]{0,160}lastPersistedRaw = fresh;/);
});

test('v22.59.2 Pocket Radio ArrowRight uses radioPlayMode instead of undefined radioMode', () => {
  assert.doesNotMatch(appJs, /\bradioMode\b/);
  assert.match(appJs, /if \(radioPlayMode === "podcast" && radioEpisodes\.length\) playRadioPodcastAt/);
});

test('v22.59.2 Smart Vocab R, 1-4, and Enter shortcuts activate on live vocabulary route', () => {
  assert.match(appJs, /\(page === "vocabulary" \|\| page === "vocab" \|\| page === "spelling"/);
  assert.match(appJs, /\/\^\[1-4\]\$\/\.test\(e\.key\)[\s\S]{0,140}\(page === "vocabulary" \|\| page === "vocab"\)/);
  assert.match(appJs, /e\.key === "Enter"[\s\S]{0,140}\(page === "vocabulary" \|\| page === "vocab"\)/);
});

test('v22.59.2 window keydown listener guards against e.defaultPrevented, open overlays, and contentEditable', () => {
  assert.match(appJs, /window\.addEventListener\("keydown", e => \{\s*if \(e\.isComposing \|\| e\.keyCode === 229\) return;\s*if \(e\.defaultPrevented\) return;\s*if \(radioOpen \|\| lexiconDrawerOpen \|\| readingPopoverState\) return;/);
});

test('v22.59.2 Flexible Training options and Vocab Next button enforce 44px touch targets and Night Mode contrast', () => {
  assert.match(stylesCss, /\.yd-flex-opt,\s*\.vocab-next-btn\s*\{[\s\S]{0,100}min-height:\s*44px;\s*touch-action:\s*manipulation;/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.yd-flex-opt\s*\{[\s\S]{0,160}color:\s*#f1f5f9;/);
});
