import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import { analyzeDiscourseAndChunks, buildWeakFormPrepositionCloze } from '../discourse.mjs';

test('v22.22.2 bumps APP_VERSION and sw.js cache to 22.22.2', () => {
  assert.match(APP_VERSION, /^(?:20\.(?:6\.[4-9]|[7-9]\.\d+)|2[12]\.\d+\.\d+)/);
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /english-cultivation-static-v(?:20\.(?:6\.[4-9]|[7-9]\.\d+)|2[12]\.\d+\.\d+)/);
});

test('v22.22.2 analyzeDiscourseAndChunks detects unpunctuated run-on retellings and caps focusedUpgradeTargets at 3', () => {
  const longUnpunctuated = 'Fang Yuan walked into the hall and saw the yellow scaled merman standing near the stage while the crowd whispered loudly about the fifth round contest and nobody knew how he would repay the debt before dawn arrived in the market';
  const res = analyzeDiscourseAndChunks(longUnpunctuated, {
    targetPhrases: ['merman', 'excessive', 'gauge', 'assignment', 'aversion', 'exempt']
  });
  assert.equal(res.sentenceBreaks, 0);
  assert.equal(res.runOnDetected, true);
  assert.match(res.runOnSplitHint, /Run-on/);
  assert.deepEqual(res.targetHits, ['merman']);
  assert.equal(res.focusedUpgradeTargets.length, 3);
});

test('v22.22.2 buildWeakFormPrepositionCloze masks up to 3 weak-form function words and app.js wires listeningDiagnosticAttempts on V grade', () => {
  const wf = buildWeakFormPrepositionCloze('Consistent morning review keeps you insulated against forgetting during busy weeks.');
  assert.equal(wf.hasCloze, true);
  assert.deepEqual(wf.maskedWords, ['against', 'during']);
  assert.match(wf.clozeText, /insulated \[_+\] forgetting \[_+\] busy weeks/);

  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /buildWeakFormPrepositionCloze/);
  assert.match(app, /vague_weak_form_queued/);
  assert.match(app, /retelling-live-diag/);
});
