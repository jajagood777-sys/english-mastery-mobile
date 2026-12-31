import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_VERSION } from '../core.mjs';
import {
  findConfusableTriplet,
  computeSpellingCharDiff,
  detectSpellingMorphRule,
  scanChineseEnglishErrors
} from '../p0-learning-enhancers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('v22.43.0 P0 Batch 1: version bump, root module precached in sw.js & wired in app.js', () => {
  assert.equal(APP_VERSION, '22.43.0');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes('english-cultivation-static-v22.43.0'));
  assert.ok(sw.includes('./p0-learning-enhancers.mjs'));
  const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(app.includes("from './p0-learning-enhancers.mjs'"));
  assert.ok(app.includes('createThreeAnchorCueCard'));
  assert.ok(app.includes('createDeferredSelfCheckBar'));
  assert.ok(app.includes('createSpellingDiffPanel'));
  assert.ok(app.includes('attachLiveGrammarScanner'));
});

test('v22.43.0 P0 #021 & #022: confusable triplets & char-level spelling diff + morph rules', () => {
  const tri = findConfusableTriplet('pervade');
  assert.ok(tri);
  assert.deepEqual(tri.words, ['pervade', 'permeate', 'penetrate']);
  const diff = computeSpellingCharDiff('recieve', 'receive');
  assert.ok(diff.some(t => t.type === 'swap' || t.type === 'miss'));
  assert.ok(detectSpellingMorphRule('receive', 'recieve').includes('i before e'));
});

test('v22.43.0 P0 #031 & #061: live ERRANT+FEI23 Chinese-English grammar & typo scanner', () => {
  const issues = scanChineseEnglishErrors('Although it rained, but he went. Despite he was tired, it rendered every child look up, therefore, rendar failed.');
  const codes = new Set(issues.map(i => i.code));
  assert.ok(codes.has('FEI23_ALTHOUGH_BUT'));
  assert.ok(codes.has('FEI23_DESPITE_CLAUSE'));
  assert.ok(codes.has('FEI23_RENDER_VERB'));
  assert.ok(codes.has('ERRANT_COMMA_SPLICE'));
  assert.ok(codes.has('SPELLING_RENDAR'));
});
