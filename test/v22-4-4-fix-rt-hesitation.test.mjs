import test from 'node:test';
import assert from 'node:assert/strict';
import { applyRtPseudoMasteryGuard, mapBehaviorToFsrsRating, scheduleFsrsReview } from '../fsrs-engine.mjs';

test('v22.10.1: realistic 18s reading window & correct answer never wipes to Lapse (0.2d)', () => {
  // 10s reading sentence + 4 options -> Good (rating 3), NOT downgraded or lapsed
  assert.equal(mapBehaviorToFsrsRating({ correct: true, rtMs: 10000 }), 3);
  const g10 = applyRtPseudoMasteryGuard({ correct: true, rtMs: 10000 });
  assert.equal(g10.rating, 3);
  assert.equal(g10.pseudoMastery, false);

  // 15s reading -> still Good (rating 3)
  assert.equal(mapBehaviorToFsrsRating({ correct: true, rtMs: 15000 }), 3);
  assert.equal(applyRtPseudoMasteryGuard({ correct: true, rtMs: 15000 }).rating, 3);

  // 25s or 60s pause -> gently Hard (rating 2), NEVER Lapse (rating 1)
  assert.equal(applyRtPseudoMasteryGuard({ correct: true, rtMs: 25000 }).rating, 2);
  assert.equal(applyRtPseudoMasteryGuard({ correct: true, rtMs: 60000 }).rating, 2);

  // Verify FSRS stability grows normally on 12s correct answer instead of collapsing to 0.2d
  const card = scheduleFsrsReview(null, 3, { nowMs: Date.now(), cardKey: 'embryo' });
  assert.ok(card.s >= 1.5, `Expected normal stability >= 1.5d, got ${card.s}`);

  // Wrong answer still lapses properly
  assert.equal(applyRtPseudoMasteryGuard({ correct: false, rtMs: 1500 }).rating, 1);
});
