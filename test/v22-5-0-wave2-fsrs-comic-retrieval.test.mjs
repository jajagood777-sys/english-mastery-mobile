import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FSRS_DEFAULTS,
  scheduleFsrsReview,
  pickBalancedDueDate,
  triageOverdueBacklog,
  buildLeechRescuePlan,
  parkLeechCard,
  isCardParked,
  bjtDateKey,
} from '../fsrs-engine.mjs';
import {
  createComicTheaterSessionState,
  stepComicQuadrantZoom,
  advanceComicHintLevel,
  comicHintGradeCeiling,
  toggleComicPanelPill,
  toggleComicReEcho,
  buildComicAttemptPayload,
  renderComicTheaterMarkup,
} from '../p2-comic-theater.mjs';
import {
  buildProgressiveHintLadder,
  applyHintLadderFsrsCeiling,
  selectRetrievalDifficultyByStability,
  createPostErrorRemediation,
  insertRemediationAtLag,
  shouldLogRemediationToFsrs,
} from '../p2-active-retrieval.mjs';
import { APP_VERSION, validateBackup } from '../core.mjs';

test('v22.33.0 Track 3: FSRS-6 21-param defaults, min-load smart fuzzing (ivl>=3d) & descending-R backlog triage', () => {
  assert.equal(FSRS_DEFAULTS.w.length, 21);
  assert.equal(FSRS_DEFAULTS.w[19], 0.0658);
  assert.equal(FSRS_DEFAULTS.w[20], 0.1542);

  const nowMs = Date.parse('2026-12-19T04:00:00Z');
  // Base interval < 3d is never fuzzed
  const shortRes = pickBalancedDueDate({ baseIntervalDays: 2, nowMs, fsrsMap: {} });
  assert.equal(shortRes.intervalDays, 2);
  assert.equal(shortRes.fuzzed, false);

  // Heavy load on day +5 -> min-load fuzzing picks quieter neighbor (+4 or +6)
  const fsrsMap = {};
  for (let i = 0; i < 12; i++) {
    fsrsMap[`busy_${i}`] = { s: 5, d: 5, dueMs: nowMs + 5 * 86400000, lastReviewMs: nowMs - 86400000 };
  }
  const balRes = pickBalancedDueDate({ baseIntervalDays: 5, nowMs, fsrsMap, cardKey: 'target_w' });
  assert.notEqual(balRes.intervalDays, 5, 'should avoid overloaded day +5');
  assert.ok(balRes.intervalDays === 4 || balRes.intervalDays === 6);

  // Descending-R backlog triage: higher-R card comes first; triggers pill when overdue > threshold
  const backlogMap = {
    high_r: { s: 30, d: 4, dueMs: nowMs - 86400000, lastReviewMs: nowMs - 31 * 86400000 },
    low_r: { s: 2, d: 7, dueMs: nowMs - 10 * 86400000, lastReviewMs: nowMs - 12 * 86400000 },
    parked_card: { s: 3, d: 6, dueMs: nowMs - 5 * 86400000, parkedUntil: nowMs + 10 * 86400000 },
  };
  const triage = triageOverdueBacklog(backlogMap, { nowMs, threshold: 1 });
  assert.equal(triage.overdueCount, 2, 'parked cards must be excluded from overdue backlog');
  assert.equal(triage.triggered, true);
  assert.match(triage.pillLabel, /Backlog Triage/);
  assert.equal(triage.prioritizedKeys[0], 'high_r', 'higher retrievability must be prioritized first');
});

test('v22.33.0 Track 3: scaffold-then-cooldown leech rescue parks 14d while preserving FSRS history & backup round-trip', () => {
  const nowMs = Date.parse('2026-12-19T04:00:00Z');
  const leechCard = {
    s: 1.8,
    d: 8.6,
    reps: 9,
    lapses: 4,
    consecutiveMisses: 2,
    distinctCorrectDays: ['2026-12-10', '2026-12-12'],
    reviewLog: [{ date: '2026-12-18', rating: 1 }],
    leech: true,
  };
  const plan = buildLeechRescuePlan(leechCard, { exampleEn: 'Strict rules help mitigate financial risk.' });
  assert.equal(plan.isLeech, true);
  assert.equal(plan.canPark14d, true);
  assert.equal(plan.cooldownDays, 14);
  assert.match(plan.scaffoldContext, /mitigate/);

  const parked = parkLeechCard(leechCard, { nowMs, cooldownDays: 14 });
  assert.equal(isCardParked(parked, nowMs), true);
  assert.equal(isCardParked(parked, nowMs + 15 * 86400000), false);
  assert.equal(parked.parkedUntilDay, bjtDateKey(nowMs + 14 * 86400000));
  assert.equal(parked.s, 1.8);
  assert.equal(parked.lapses, 4);
  assert.equal(parked.reviewLog.length, 1);

  const restored = validateBackup({
    version: 1,
    items: [],
    attempts: [],
    sessions: [],
    fsrsState: { mitigate: parked },
  });
  assert.equal(restored.fsrsState.mitigate.parkedUntil, parked.parkedUntil);
  assert.equal(restored.fsrsState.mitigate.lapses, 4);
});

test('v22.33.0 Track 4: Comic Theater 2x2 quadrant zoom stepping, 3-tier hint ladder, panel pills & re-echo', () => {
  const prompt = {
    id: 'ct-wave2',
    mode: 'missing_panel',
    title: 'Wave 2 Comic',
    missionEn: 'Narrate panel 4.',
    obligatoryWords: [
      { word: 'mitigate', hintEn: 'make less severe' },
      { word: 'scrutinize', hintEn: 'examine closely' },
    ],
    connectors: ['consequently', 'whereas'],
  };
  const session = createComicTheaterSessionState(prompt);
  assert.equal(session.zoomStep, 0);
  assert.equal(session.hintLevel, 0);
  assert.equal(session.retellCueSec, 5);

  // Step 0 -> 1 -> 2 -> 3 -> 4 -> 0
  for (let expected of [1, 2, 3, 4, 0]) {
    stepComicQuadrantZoom(session);
    assert.equal(session.zoomStep, expected);
    assert.equal(session.imageZoomed, expected > 0);
  }

  // Hint ladder 0 -> 1 -> 2 -> 3 tied to hintPeeked & FSRS ceiling
  advanceComicHintLevel(session);
  assert.equal(session.hintLevel, 1);
  assert.equal(comicHintGradeCeiling(1).maxGrade, 3);
  advanceComicHintLevel(session);
  advanceComicHintLevel(session);
  assert.equal(session.hintLevel, 3);
  assert.equal(comicHintGradeCeiling(3).maxGrade, 1);

  toggleComicPanelPill(session, 1);
  toggleComicPanelPill(session, 3);
  toggleComicReEcho(session);
  assert.deepEqual(session.tappedPanels, [1, 3]);
  assert.equal(session.reEchoEnabled, true);

  const payload = buildComicAttemptPayload({ prompt, session, elapsedSeconds: 55 });
  assert.equal(payload.hintLevel, 3);
  assert.equal(payload.hintPeeked, true);
  assert.equal(payload.hintGradeCeiling, 1);
  assert.deepEqual(payload.tappedPanels, [1, 3]);
  assert.equal(payload.reEchoEnabled, true);

  const html = renderComicTheaterMarkup({ prompt, session, imageUrl: 'blob:test' });
  assert.match(html, /data-comic-zoom-step="0"/);
  assert.match(html, /data-comic-panel-pill="1"/);
  assert.match(html, /data-comic-hint-ladder/);
  assert.match(html, /data-comic-reecho-toggle/);
  assert.match(html, /5s Think Cue/);
});

test('v22.33.0 Track 8: 3-rung hint ladder FSRS ceiling, stability escalation & 2-step post-error micro-remediation', () => {
  const ladder = buildProgressiveHintLadder('mitigate', {
    exampleEn: 'Early planning can mitigate severe delays.',
    senseEn: 'make less severe',
    collocation: 'mitigate risk',
  });
  assert.equal(ladder.rungs.length, 4);
  assert.match(ladder.rungs[1].text, /_____/);
  assert.match(ladder.rungs[2].text, /miti____/);
  assert.match(ladder.rungs[3].text, /mitigate — make less severe/);

  assert.equal(applyHintLadderFsrsCeiling(4, 0).rating, 4);
  assert.equal(applyHintLadderFsrsCeiling(4, 1).rating, 3);
  assert.equal(applyHintLadderFsrsCeiling(4, 2).rating, 3);
  assert.equal(applyHintLadderFsrsCeiling(4, 3).rating, 1);
  assert.equal(applyHintLadderFsrsCeiling(3, 3).forcesAgain, true);

  assert.equal(selectRetrievalDifficultyByStability(1.5).stage, 'recognition_scaffold');
  assert.equal(selectRetrievalDifficultyByStability(7.0).stage, 'partial_cloze');
  assert.equal(selectRetrievalDifficultyByStability(21.0).stage, 'free_production');

  const rem = createPostErrorRemediation({
    id: 'W01',
    target: 'mitigate',
    archivedExample: 'Early planning can mitigate severe delays.',
  }, { lagCards: 3 });
  assert.deepEqual(rem.step1IntactEcho.audioSegments, ['mitigate', 'Early planning can mitigate severe delays.']);
  assert.equal(rem.step2LagRequiz.transientRemediation, true);
  assert.equal(rem.step2LagRequiz.skipFsrsLog, true);
  assert.equal(shouldLogRemediationToFsrs(rem.step2LagRequiz), false);
  assert.equal(shouldLogRemediationToFsrs({ id: 'W01', target: 'mitigate' }), true);

  const q = [{ id: 'W01' }, { id: 'W02' }, { id: 'W03' }, { id: 'W04' }, { id: 'W05' }];
  const q2 = insertRemediationAtLag(q, 0, rem.step2LagRequiz, 3);
  assert.equal(q2.length, 6);
  assert.equal(q2[4].id, 'W01:remediate');
  // Deduplicated on second insert
  const q3 = insertRemediationAtLag(q2, 0, rem.step2LagRequiz, 3);
  assert.equal(q3.length, 6);

  // SW precaches p2-active-retrieval.mjs and version is 22.33.0
  assert.equal(APP_VERSION, '22.33.0');
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes('./p2-active-retrieval.mjs'));
});
