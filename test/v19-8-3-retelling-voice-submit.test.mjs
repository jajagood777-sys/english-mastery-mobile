import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { composeReadingRetellingSubmission } from '../core.mjs';

test('v22.38.0 composeReadingRetellingSubmission supports voice-only retelling and app.js renders visible submission receipt + toast', () => {
  const res = composeReadingRetellingSubmission({
    reading: { id: 'R1', packId: 'P1' },
    current: { id: 'retelling:R1:draft', readingId: 'R1', recordingIds: ['rec-1'] },
    answer: ''
  });
  assert.ok(res);
  assert.equal(res.status, 'VOICE_UNASSESSED');
  assert.deepEqual(res.recordingIds, ['rec-1']);
  assert.ok(res.firstSubmittedAt);

  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /Retelling submitted \(/);
  assert.match(app, /Audio retelling submitted \(/);
  assert.match(app, /last\?\.firstSubmittedAt\?"✓ Update Retelling":"Submit Retelling"/);
  assert.match(app, /Audio response submitted \(/);
});
