import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  estimateReadingStats,
  countSpellingFirstTryMisses,
  buildHandoverContentsSummary
} from '../p1-reading-transfer-ux.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.10.0 #034: estimateReadingStats calculates word count and minutes accurately', () => {
  const sample = 'word '.repeat(360);
  const res = estimateReadingStats(sample, 180);
  assert.equal(res.words, 360);
  assert.equal(res.minutes, 2);
  assert.equal(estimateReadingStats('').words, 0);
});

test('v22.10.0 #049: countSpellingFirstTryMisses counts only non-skipped first-try errors', () => {
  const attempts = [
    { firstCorrect: false, skipped: false },
    { firstCorrect: true, skipped: false },
    { firstCorrect: false, skipped: true },
    { firstCorrect: false, skipped: false }
  ];
  assert.equal(countSpellingFirstTryMisses(attempts), 2);
});

test('v22.10.0 #082: buildHandoverContentsSummary reflects Stream A, pack, and recordings', () => {
  const s = buildHandoverContentsSummary({ streamACount: 3, recordingCount: 2, hasPack: true });
  assert.match(s.text, /Battle Report JSON/);
  assert.match(s.text, /Source Pack/);
  assert.match(s.text, /Stream A \(3\)/);
  assert.match(s.text, /2 local recording\(s\)/);
});

test('v22.10.0 static wiring preserves sw precache and all Batch 6 hooks', () => {
  assert.match(swSrc, /english-cultivation-static-v22\.10\.0/);
  assert.match(swSrc, /\.\/p1-reading-transfer-ux\.mjs/);
  assert.match(appSrc, /createReadingEstimateBadge/);
  assert.match(appSrc, /createSpellingMissesPill/);
  assert.match(appSrc, /createHandoverContentsPreview/);
});
