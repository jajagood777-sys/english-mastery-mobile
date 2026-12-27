import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  APP_VERSION,
  sanitizeReadingScrollProgress,
  mergeBackupState,
  migrateBackupPayload
} from '../core.mjs';

test('v22.10.1: sanitizeReadingScrollProgress clamps 0..100 and ignores invalid entries', () => {
  assert.equal(APP_VERSION, '22.10.1');
  assert.deepEqual(sanitizeReadingScrollProgress(null), {});
  assert.deepEqual(sanitizeReadingScrollProgress(['bad']), {});
  assert.deepEqual(
    sanitizeReadingScrollProgress({ 'art-1': 42.6, 'art-2': -10, 'art-3': 185, '': 50, 'art-4': 'NaN' }),
    { 'art-1': 43, 'art-2': 0, 'art-3': 100 }
  );
});

test('v22.10.1: mergeBackupState & migrateBackupPayload preserve readingScrollProgress', () => {
  const merged = mergeBackupState(
    { items: [], attempts: [], sessions: [], readings: [], readingMarks: [], readingScrollProgress: { r1: 35, r2: 80 } },
    { items: [], attempts: [], sessions: [], readings: [], readingMarks: [], readingScrollProgress: { r1: 65, r3: 22 } }
  );
  assert.deepEqual(merged.readingScrollProgress, { r1: 65, r2: 80, r3: 22 });

  const migrated = migrateBackupPayload({
    version: 3,
    items: [],
    attempts: [],
    sessions: [],
    readings: [],
    readingMarks: [],
    readingScrollProgress: { r1: 74, rBad: 999 }
  });
  assert.deepEqual(migrated.readingScrollProgress, { r1: 74, rBad: 100 });
});

test('v22.10.1: app.js clears reading popover & pending tap timer on double-tap, page switch, and article change', () => {
  const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(src.includes('let readingTapLookupTimer=null;'), 'hoisted readingTapLookupTimer');
  assert.ok(src.includes("Read English Material"), 'preserves E2E reading heading for real-app CI');
  assert.ok(src.includes('Spelling · Item ${j.spellingIndex+1} / ${tasks.length}'), 'preserves E2E spelling question counter');
  assert.ok(src.includes('Finish Reading & Next Stage'), 'preserves E2E reading completion button label');
  assert.ok(src.includes('function clearReadingPopoverGuard()'), 'clearReadingPopoverGuard helper');
  assert.ok(src.includes("activeReadingBookmarkId='';clearReadingPopoverGuard();"), 'setPage clears popover guard');
  assert.ok(src.includes("select.addEventListener('change',()=>{stopSpeech();clearReadingPopoverGuard();"), 'article switch clears popover guard');
  assert.ok(src.includes('const handleDoubleTapAt=(paraEl,x,y,targetEl)=>{\n  if(!paraEl)return false;\n  clearReadingPopoverGuard();'), 'double-tap cancels pending single-tap popover');
});
