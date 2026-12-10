import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeBackupState } from '../core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v20.8.41 Audit: mergeBackupState preserves fsrsState, masteredVocabWords, and companionState recordings/progress', () => {
  const current = {
    items: [],
    fsrsState: { dispatch: { S: 5.0, D: 4.5, reps: 2 } },
    masteredVocabWords: ['sat'],
    companionState: {
      activeModuleId: 'phonics-d01',
      progress: { 'phonics-d01': { doneIds: ['s-a'], recordingIds: ['rec-cur'] } }
    }
  };
  const restored = {
    items: [],
    fsrsState: { gauge: { S: 3.0, D: 5.2, reps: 1 } },
    masteredVocabWords: ['pan'],
    companionState: {
      activeModuleId: 'phonics-d01',
      progress: { 'phonics-d01': { doneIds: ['s-i'], recordingIds: ['rec-old'] } }
    }
  };
  const merged = mergeBackupState(current, restored);
  assert.ok(merged.fsrsState.dispatch && merged.fsrsState.gauge);
  assert.deepEqual(merged.masteredVocabWords.sort(), ['pan', 'sat']);
  assert.deepEqual(merged.companionState.progress['phonics-d01'].doneIds.sort(), ['s-a', 's-i']);
  assert.deepEqual(merged.companionState.progress['phonics-d01'].recordingIds.sort(), ['rec-cur', 'rec-old']);
});

test('v20.8.41 Audit: No hollow toggles — backlogRetentionMode writes desiredRetention and complexInterleaveMode builds interleaved pool', () => {
  assert.match(appJs, /data\.settings\.desiredRetention = ret85 \? 0\.90 : 0\.85;/);
  assert.match(appJs, /const buildInterleavedComplexDrills = \(\) => \{/);
  assert.match(appJs, /const activeDrillPool = complexInterleaveMode \? buildInterleavedComplexDrills\(\)/);
});

test('v20.8.41 Audit: Every .mjs module imported by app.js is precached in sw.js ASSETS', () => {
  const imports = [...new Set([...appJs.matchAll(/from\s+['"]\.\/([^'"]+\.mjs)['"]/g)].map(m => m[1]))];
  assert.ok(imports.length >= 25);
  for (const mod of imports) {
    assert.ok(swJs.includes(`./${mod}`), `Missing ./${mod} in sw.js ASSETS`);
  }
});

test('v20.8.41 Hotfix: Pre-sentences Phonics bridge button sets declared companionLabMode (zero companionMainTab)', () => {
  assert.doesNotMatch(appJs, /companionMainTab/);
  assert.match(appJs, /companionLabMode='review';companionReviewTab='hvpt';setPage\('companion'\);/);
});
