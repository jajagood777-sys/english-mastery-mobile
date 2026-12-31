import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computePracticeRemaining,
  computeComplexLabMastery,
  buildHomeHealthFooterText
} from '../p1-sentence-transfer-finish.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.42.0 #038: computePracticeRemaining calculates done, remaining, and pct', () => {
  const r = computePracticeRemaining({ queue: [1, 2, 3, 4, 5], index: 2 });
  assert.equal(r.done, 2);
  assert.equal(r.remaining, 3);
  assert.equal(r.pct, 40);
});

test('v22.42.0 #065: computeComplexLabMastery counts unique doneIds and swap entries', () => {
  const m = computeComplexLabMastery({ doneIds: ['a', 'b', 'a'], entries: [{ id: 'e1' }, { id: 'e2' }] });
  assert.equal(m.masteredCount, 2);
  assert.equal(m.entriesCount, 2);
});

test('v22.42.0 #096: buildHomeHealthFooterText formats live version and counts', () => {
  const t = buildHomeHealthFooterText({ appVersion: '22.42.0', itemCount: 120, streamACount: 3 });
  assert.match(t, /v22\.42\.0/);
  assert.match(t, /120 items/);
  assert.match(t, /Stream A: 3/);
});

test('v22.42.0 static wiring preserves sw precache and all Batch 10 hooks', () => {
  assert.match(swSrc, /english-cultivation-static-v22\.42\.0/);
  assert.match(swSrc, /\.\/p1-sentence-transfer-finish\.mjs/);
  assert.match(appSrc, /createPracticeProgressStrip/);
  assert.match(appSrc, /createComplexLabMasteryBadge/);
  assert.match(appSrc, /createHomeHealthFooter/);
});
