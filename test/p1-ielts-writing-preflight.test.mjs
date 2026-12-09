import test from 'node:test';
import assert from 'node:assert/strict';
import { countWords, runIeltsBand75Preflight } from '../p1-ielts-writing-preflight.mjs';

test('runIeltsBand75Preflight catches contractions, comma splices, and personal slips', () => {
  const sample =
    "Relying on AI apps is honestly beneficail, however, learners can't focus when they've skipped structed practice or are deprived from quiet time.";
  const res = runIeltsBand75Preflight(sample);
  assert.equal(res.passed, false);
  const types = new Set(res.issues.map((i) => i.type));
  assert.ok(types.has('contraction'));
  assert.ok(types.has('comma_splice'));
  assert.ok(types.has('spelling'));
  assert.ok(types.has('collocation'));
  assert.ok(types.has('register'));
});

test('runIeltsBand75Preflight passes clean Band 7.5 W008 model essay', () => {
  const clean =
    'Relying on AI-powered language apps is genuinely beneficial for busy adult learners because they remove rigid scheduling barriers. For instance, an application can autonomously generate a structured daily study plan that stays flexible around shifting work hours, allowing adults to review core vocabulary and practice short speaking drills during a daily commute. However, there is a clear trade-off when learners depend on software alone for long-term progress. Because an algorithm has no real emotions and has never experienced the genuine frustration of struggling with a foreign language, it cannot always diagnose subtle hesitation or offer the empathetic feedback that an experienced live teacher provides. Over-reliance on automated tools therefore carries a high risk of leaving real-world speaking skills mechanical and unnatural. In my view, adults should combine AI apps with regular in-person classes; only in this way can we enjoy daily convenience while still building authentic human communication skills.';
  const res = runIeltsBand75Preflight(clean);
  assert.equal(res.passed, true);
  assert.equal(res.issueCount, 0);
  assert.equal(res.inWordRange, true);
  assert.ok(countWords(clean) >= 140 && countWords(clean) <= 170);
});
