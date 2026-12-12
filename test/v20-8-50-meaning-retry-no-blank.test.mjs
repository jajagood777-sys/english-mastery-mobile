import test from 'node:test';
import assert from 'node:assert/strict';
import { scheduleInSessionDelayedRetry } from '../vocab.mjs';
import { shouldHideVocabTargetHeader } from '../ux-100.mjs';

test('v20.8.54: Word->Meaning delayed retry preserves target word and never hides header', () => {
  const meaningTask = {
    id: '20261211-VP023',
    target: 'briskly',
    type: 'meaning_match',
    antiSpoilerTransformed: true,
    prompt: 'Choose the meaning that accurately matches "briskly" (no word-pick spoiler).',
    options: [
      { id: 'A', text: 'in a quick, energetic, and lively way' },
      { id: 'B', text: 'thin, smooth, delicate white ceramic material' },
      { id: 'C', text: 'focused mainly on seeking easy pleasure' },
      { id: 'D', text: 'likely or expected to become something soon' }
    ],
    correctOptionIds: ['A'],
    archivedExample: 'She walked briskly down the avenue.'
  };
  const nextQ = scheduleInSessionDelayedRetry([meaningTask, { id: 'q2' }, { id: 'q3' }, { id: 'q4' }], 0, meaningTask, { delayGap: 2 });
  const retry = nextQ.find(x => x.id === '20261211-VP023__retry');
  assert.ok(retry, 'retry task should be scheduled');
  assert.ok(retry.prompt.includes('"briskly"'), 'retry prompt must keep target word, not blank it out');
  assert.ok(!retry.prompt.includes('______'), 'retry prompt must not contain blank underscores');
  assert.equal(shouldHideVocabTargetHeader(retry), false, 'target word header must remain visible for meaning_match');

  // Even a legacy corrupted retry task with "______" from localStorage must still keep header visible
  const legacyCorrupted = {
    ...meaningTask,
    id: '20261211-VP023__retry',
    prompt: 'Choose the meaning that accurately matches "______" (no word-pick spoiler).'
  };
  assert.equal(shouldHideVocabTargetHeader(legacyCorrupted), false, 'legacy corrupted meaning_match retry must not hide header');
});
