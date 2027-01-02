import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FSRS_SKILL_PRESETS, applyRtPseudoMasteryGuard } from '../fsrs-engine.mjs';
import { computeFlexibleStreakState } from '../motivation.mjs';
import { buildAntiSycophancyDebatePrompt, buildThreeWayRegisterGuard } from '../sla-enhancers.mjs';
import { buildNativeCalibrationChecklist, evaluate14DayModuleRoi } from '../adaptive-companion.mjs';

test('v22.59.2 Track 01 & 03: FSRS skill presets & RT pseudo-mastery downgrade', () => {
  assert.equal(FSRS_SKILL_PRESETS.vocab.desiredRetention, 0.88);
  assert.equal(FSRS_SKILL_PRESETS.grammar.desiredRetention, 0.92);
  assert.equal(applyRtPseudoMasteryGuard({ correct: true, rtMs: 1200 }).rating, 4);
  assert.equal(applyRtPseudoMasteryGuard({ correct: true, rtMs: 9000 }).rating, 3);
  assert.equal(applyRtPseudoMasteryGuard({ correct: true, rtMs: 22000 }).rating, 2);
  assert.equal(applyRtPseudoMasteryGuard({ correct: false, rtMs: 1000 }).rating, 1);
});

test('v22.59.2 Track 24: Anti-burnout flexible streak reserves & 48h repair without red-X', () => {
  const st = computeFlexibleStreakState(['2026-12-01', '2026-12-02'], { todayStr: '2026-12-04', weeklyReserves: 2 });
  assert.equal(st.showBrokenRedX, false);
  assert.equal(st.repairEligible, true);
  assert.equal(st.mvdFloorMinutes, 5);
});

test('v22.59.2 Track 27 & 31: Anti-sycophancy Part 3 & 3-way IELTS register guard', () => {
  const p = buildAntiSycophancyDebatePrompt('We should ban cars.', 2, { forceClarificationTrap: true });
  assert.match(p, /zero-sycophancy/i);
  assert.match(p, /we should\/must\/will/i);
  assert.match(p, /Could you clarify/i);
  const reg = buildThreeWayRegisterGuard('a calamitous omen');
  assert.match(reg.speaking_band75_prompt, /conversational/i);
  assert.match(reg.writing_band75_prompt, /Academic Writing/i);
});

test('v22.59.2 Track 30, 35 & 36: Native A/B calibration & 14-day ROI pruning', () => {
  const cal = buildNativeCalibrationChecklist(['embarrassed']);
  assert.equal(cal.length, 1);
  assert.match(cal[0].step1_zero_text_blind, /audio-only/i);
  const roi = evaluate14DayModuleRoi([
    { module: 'StreamB', activeDays14d: 12, netNewMastered14d: 30, unassistedPassRate: 0.85, frictionRatio: 0.1 },
    { module: 'DeadTab', activeDays14d: 0, netNewMastered14d: 0, unassistedPassRate: 0, frictionRatio: 0.5 },
  ]);
  assert.equal(roi[0].disposition, 'KEEP');
  assert.equal(roi[1].disposition, 'SUNSET');
});

test('v22.59.2 Track 12: iOS standalone PWA safe file export & sw.js cache version', () => {
  const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appSrc, /function isIosStandalonePwa\(/);
  assert.match(appSrc, /navigator\.share\(\{files:\[file\]/);
  const swSrc = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(swSrc, /english-cultivation-static-v22\.59\.2/);
  assert.match(swSrc, /\.\/release-safety\.mjs/);
});
