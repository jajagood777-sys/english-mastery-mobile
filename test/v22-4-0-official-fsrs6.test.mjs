import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FSRS_DEFAULTS,
  computeRetrievability,
  scheduleFsrsReview,
  replayFsrsCardHistory
} from '../fsrs-engine.mjs';

test('v22.11.1 uses exact official 21-parameter FSRS-6 weights aligned with backend', () => {
  assert.equal(FSRS_DEFAULTS.w.length, 21);
  assert.equal(FSRS_DEFAULTS.w[0], 0.212);
  assert.equal(FSRS_DEFAULTS.w[20], 0.1542);
  // Exact 0.90 retrievability when t === S
  assert.ok(Math.abs(computeRetrievability(10, 10) - 0.90) < 0.001);
});

test('v22.11.1 Again (1) never jumps far and locks to 1-day retest', () => {
  const mature = { d: 4.5, s: 25.0, reps: 5, lapses: 0, lastReviewMs: Date.UTC(2026, 11, 1) };
  const afterMiss = scheduleFsrsReview(mature, 1, { nowMs: Date.UTC(2026, 11, 17), cardKey: 'impend' });
  assert.equal(afterMiss.intervalDays, 1);
  assert.ok(afterMiss.s <= 1.2);
  assert.equal(afterMiss.lapses, 1);
});

test('v22.11.1 Hard (2) stays conservative and never jumps long', () => {
  const fragile = { d: 6.5, s: 2.0, reps: 2, lapses: 1, lastReviewMs: Date.UTC(2026, 11, 15) };
  const afterHard = scheduleFsrsReview(fragile, 2, { nowMs: Date.UTC(2026, 11, 17), cardKey: 'cable' });
  assert.equal(afterHard.intervalDays, 1);
  assert.ok(afterHard.s <= 2.5);
});

test('v22.11.1 Good (3) escapes legacy low-S trap and appends event-sourced reviewLog', () => {
  const trapped = { d: 7.5, s: 0.5, reps: 3, lapses: 1, lastReviewMs: Date.UTC(2026, 11, 15) };
  const afterGood = scheduleFsrsReview(trapped, 3, { nowMs: Date.UTC(2026, 11, 17), cardKey: 'ranger', enableFuzz: false });
  assert.ok(afterGood.s >= 7.0);
  assert.ok(afterGood.intervalDays >= 7);
  assert.equal(afterGood.reviewLog.length, 1);
  assert.equal(afterGood.reviewLog[0].rating, 3);
});

test('v22.11.1 replayFsrsCardHistory deterministically rebuilds state from append-only events', () => {
  const replayed = replayFsrsCardHistory([
    { date: '2026-12-01', rating: 3 },
    { date: '2026-12-04', rating: 3 },
    { date: '2026-12-17', rating: 3 }
  ], { enableFuzz: false });
  assert.equal(replayed.reps, 3);
  assert.ok(replayed.s > 15);
});
