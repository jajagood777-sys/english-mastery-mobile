import test from 'node:test';
import assert from 'node:assert/strict';
import { PHONICS_DAYS1TO3_CHEAT_SHEET } from '../p1-phonics-7day-sync.mjs';
import { computeAtomicNextDueBjt, isReceptiveOnlyGrade } from '../p1-atomic-kvn-and-sleeptimer.mjs';

test('v20.8.49: PHONICS_DAYS1TO3_CHEAT_SHEET covers 3 Vowel Team buckets and 3-step syllable cut rules', () => {
  assert.equal(PHONICS_DAYS1TO3_CHEAT_SHEET.length, 4);
  const combined = PHONICS_DAYS1TO3_CHEAT_SHEET.map(x => `${x.label} ${x.cue}`).join(' ');
  assert.match(combined, /ai\/ay/i);
  assert.match(combined, /oi\/oy/i);
  assert.match(combined, /oo/);
  assert.match(combined, /VC\|CCV/);
  assert.match(combined, /C-le/);
});

test('v20.8.49: R18.4 receptive-only ✓(0) guard never graduates or advances K streak', () => {
  assert.equal(isReceptiveOnlyGrade('✓(0)'), true);
  assert.equal(isReceptiveOnlyGrade('RECEPTIVE_OK_PRODUCTIVE_GAP'), true);
  assert.equal(isReceptiveOnlyGrade('K', true), true);
  assert.equal(isReceptiveOnlyGrade('K', false), false);

  const locked = computeAtomicNextDueBjt({ grade: 'K', currentStreak: 3, todayBjt: '2026-12-12', receptiveOnly: true });
  assert.equal(locked.grade, '✓(0)');
  assert.equal(locked.nextStreak, 0);
  assert.equal(locked.intervalDays, 1);
  assert.equal(locked.nextDueBjt, '2026-12-13');
  assert.equal(locked.receptiveOnly, true);

  const direct = computeAtomicNextDueBjt({ grade: '✓(0)', currentStreak: 2, todayBjt: '2026-12-12' });
  assert.equal(direct.grade, '✓(0)');
  assert.equal(direct.nextStreak, 0);
  assert.equal(direct.intervalDays, 1);
});
