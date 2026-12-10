import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRadioPlaylist, computeRetrievalPauseMs } from '../radio.mjs';
import { buildThreeAnchorSpeakingCue } from '../sla-enhancers.mjs';
import { APP_VERSION, recordDeferredSpeakingCheck } from '../core.mjs';

test('v20.8.44: APP_VERSION is 20.8.44', () => {
  assert.equal(APP_VERSION, '20.8.44');
});

test('v20.8.44: computeRetrievalPauseMs returns 3000ms for pron_rescue/word and clamped 2500-6000ms for sentences', () => {
  assert.equal(computeRetrievalPauseMs({ kind: 'pron_rescue', text: 'gauge' }), 3000);
  assert.equal(computeRetrievalPauseMs({ kind: 'word', text: 'ascertain' }), 3000);
  assert.equal(computeRetrievalPauseMs({ kind: 'sentence', text: 'short line' }), 2500);
  assert.equal(computeRetrievalPauseMs({ kind: 'sentence', text: 'one two three four five six seven eight nine ten' }), 3500);
  assert.equal(computeRetrievalPauseMs({ kind: 'sentence', text: 'a '.repeat(30).trim() }), 6000);
});

test('v20.8.44: buildRadioPlaylist weak_sniper includes all 14 fossilized pronunciation rescue micro-sentences with 3000ms pause', () => {
  const tracks = buildRadioPlaylist({ channel: 'pron_rescue', scope: 'all' });
  const pronTracks = tracks.filter(t => t.kind === 'pron_rescue');
  assert.equal(pronTracks.length, 14);
  for (const t of pronTracks) {
    assert.equal(t.retrievalPauseMs, 3000);
    assert.equal(t.exposureOnly, true);
    assert.ok(t.segments.length >= 2);
  }
});

test('v20.8.44: buildThreeAnchorSpeakingCue enforces <=9 words total and provides recoveryMove + 2 deferred checks', () => {
  const cue = buildThreeAnchorSpeakingCue({
    anchors: ['the most recent one', 'try not to take personally', 'clear embarrassed pronunciation extra words']
  });
  assert.equal(cue.anchors.length, 3);
  assert.ok(cue.totalWords <= 9, `Expected <=9 words, got ${cue.totalWords}`);
  assert.equal(cue.recoveryMove, 'What I mean is...');
  assert.equal(cue.deferredChecks.length, 2);
});

test('v20.8.44: recordDeferredSpeakingCheck persists post-recording check state for battle report evidence', () => {
  const state = {};
  recordDeferredSpeakingCheck(state, 'T01', 'used_target_chunk', true);
  recordDeferredSpeakingCheck(state, 'T01', 'pron_target_clean', true);
  assert.deepEqual(state.deferredSpeakingChecks.T01, {
    used_target_chunk: true,
    pron_target_clean: true
  });
});
