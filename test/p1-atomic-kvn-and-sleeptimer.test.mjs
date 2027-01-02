import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAtomicNextDueBjt,
  nextSleepPresetValue,
  formatSleepPresetLabel
} from '../p1-atomic-kvn-and-sleeptimer.mjs';

test('v22.59.2: computeAtomicNextDueBjt advances K independently and resets V/N to +1d', () => {
  const k1 = computeAtomicNextDueBjt({ grade: 'K', currentStreak: 0, todayBjt: '2026-12-08' });
  assert.equal(k1.intervalDays, 3);
  assert.equal(k1.nextDueBjt, '2026-12-11');

  const k2 = computeAtomicNextDueBjt({ grade: 'K', currentStreak: 2, todayBjt: '2026-12-08' });
  assert.equal(k2.intervalDays, 14);
  assert.equal(k2.nextDueBjt, '2026-12-22');

  const v1 = computeAtomicNextDueBjt({ grade: 'V', currentStreak: 3, todayBjt: '2026-12-08' });
  assert.equal(v1.intervalDays, 1);
  assert.equal(v1.nextDueBjt, '2026-12-09');
  assert.equal(v1.nextStreak, 0);

  const n1 = computeAtomicNextDueBjt({ grade: 'N', currentStreak: 2, todayBjt: '2026-12-08' });
  assert.equal(n1.intervalDays, 1);
  assert.equal(n1.nextDueBjt, '2026-12-09');
});

test('v22.59.2: sleep timer preset cycle & labels work cleanly', () => {
  assert.equal(nextSleepPresetValue(0), -1);
  assert.equal(nextSleepPresetValue(-1), 15);
  assert.equal(nextSleepPresetValue(15), 30);
  assert.equal(nextSleepPresetValue(30), 45);
  assert.equal(nextSleepPresetValue(45), 0);
  assert.equal(formatSleepPresetLabel(-1), '🌙 End of Ep');
  assert.equal(formatSleepPresetLabel(30), '🌙 30m');
  assert.equal(formatSleepPresetLabel(0), '🌙 Timer');
});
