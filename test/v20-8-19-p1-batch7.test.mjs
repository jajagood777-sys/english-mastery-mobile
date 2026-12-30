import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeVocabEta,
  computeSpeechPaceTarget,
  buildSessionHighlightLine
} from '../p1-vocab-speech-finish.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.31.0 #028: computeVocabEta calculates remaining tasks and minute estimate', () => {
  const eta = computeVocabEta(10, 40, 12);
  assert.equal(eta.remaining, 30);
  assert.equal(eta.estMinutes, 6);
  assert.equal(computeVocabEta(40, 40).remaining, 0);
});

test('v22.31.0 #046: computeSpeechPaceTarget computes word count and Band-7 target seconds', () => {
  const res = computeSpeechPaceTarget('word '.repeat(72), 145);
  assert.equal(res.words, 72);
  assert.equal(res.targetSec, 30);
});

test('v22.31.0 #086: buildSessionHighlightLine formats real factual recap', () => {
  const line = buildSessionHighlightLine({
    active_seconds: 720,
    total_rated_attempts: 12,
    vocabulary_practice_evidence: { summary: { total: 40 } }
  }, 4);
  assert.match(line, /12 min/);
  assert.match(line, /52 responses/);
  assert.match(line, /4 queued for tonight's Stream A/);
});

test('v22.31.0 static wiring preserves sw precache and all Batch 7 hooks', () => {
  assert.match(swSrc, /english-cultivation-static-v22\.31\.0/);
  assert.match(swSrc, /\.\/p1-vocab-speech-finish\.mjs/);
  assert.match(appSrc, /createVocabEtaPill/);
  assert.match(appSrc, /createSpeechPaceBadge/);
  assert.match(appSrc, /createSessionHighlightStrip/);
});
