import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  createFsrsCard,
  scheduleFsrsReview
} from '../fsrs-engine.mjs';
import * as core from '../core.mjs';
import { shouldHideVocabTargetHeader } from '../ux-100.mjs';
import { scheduleInSessionDelayedRetry } from '../vocab.mjs';
import { createSpellingHintLadderBar } from '../p1-spelling-fluency.mjs';
import {
  computeFsrsRetrievability,
  computeFsrsStabilityTiers
} from '../p2-flagship-v21.mjs';
import { buildComicAttemptPayload } from '../p2-comic-theater.mjs';

const {
  buildBattleReport,
  buildMasteryAnalytics,
  replayFsrsShadowHistory,
  compactStateForStorage,
  buildSpellingSummary,
  spellingPassed
} = core;

const buildCentralFeedback = core.buildCentralFeedbackPacket || core.buildCentralLearningFeedback;

function createMockDocument() {
  const makeNode = (tag) => {
    const listeners = new Map();
    return {
      tagName: String(tag || '').toUpperCase(),
      className: '',
      type: '',
      textContent: '',
      hidden: false,
      disabled: false,
      children: [],
      append(...nodes) {
        this.children.push(...nodes);
      },
      addEventListener(event, fn) {
        const list = listeners.get(event) || [];
        list.push(fn);
        listeners.set(event, list);
      },
      click() {
        if (this.disabled) return;
        for (const fn of (listeners.get('click') || [])) fn();
      }
    };
  };
  return { createElement: makeNode };
}

// ============================================================================
// 1. FSRS-6 Anti-Overwrite & Same-Day Again -> Good Guard (fsrs-engine.mjs)
// ============================================================================

test('v22.4.1 FSRS-6 same-day Again (1) -> Good (3) keeps intervalDays=1, caps s<=1.2, and does not add today to distinctCorrectDays', () => {
  const t0 = Date.UTC(2026, 11, 18, 2, 0, 0);
  const t1 = Date.UTC(2026, 11, 18, 2, 10, 0);
  const todayKey = '2026-12-18';
  const mature = {
    ...createFsrsCard(Date.UTC(2026, 11, 1)),
    d: 4.5,
    s: 20.0,
    reps: 5,
    lapses: 0,
    distinctCorrectDays: ['2026-12-01', '2026-12-08'],
    lastReviewMs: Date.UTC(2026, 11, 8)
  };

  const afterMiss = scheduleFsrsReview(mature, 1, {
    nowMs: t0,
    cardKey: 'mitigate',
    enableFuzz: false
  });
  assert.equal(afterMiss.intervalDays, 1);
  assert.ok(afterMiss.s <= 1.2, `expected s <= 1.2 after Again, got ${afterMiss.s}`);

  const afterSameDayGood = scheduleFsrsReview(afterMiss, 3, {
    nowMs: t1,
    cardKey: 'mitigate',
    enableFuzz: false
  });
  assert.equal(afterSameDayGood.intervalDays, 1);
  assert.ok(afterSameDayGood.s <= 1.2, `expected s <= 1.2 after same-day Again->Good, got ${afterSameDayGood.s}`);
  assert.ok(
    !(afterSameDayGood.distinctCorrectDays || []).includes(todayKey),
    'same-day Again->Good must not add today to distinctCorrectDays'
  );
});

test('v22.4.1 FSRS-6 { isRelearningRetry: true } does not inflate s, intervalDays, or distinctCorrectDays', () => {
  const t0 = Date.UTC(2026, 11, 18, 3, 0, 0);
  const t1 = Date.UTC(2026, 11, 18, 3, 5, 0);
  const todayKey = '2026-12-18';

  const base = scheduleFsrsReview(
    { ...createFsrsCard(Date.UTC(2026, 11, 10)), d: 5.5, s: 6.0, reps: 3, lastReviewMs: Date.UTC(2026, 11, 10) },
    1,
    { nowMs: t0, cardKey: 'tenacious', enableFuzz: false }
  );

  const afterRetry = scheduleFsrsReview(base, 3, {
    nowMs: t1,
    cardKey: 'tenacious',
    enableFuzz: false,
    isRelearningRetry: true
  });

  assert.ok(afterRetry.s <= base.s, `expected s (${afterRetry.s}) <= base.s (${base.s})`);
  assert.ok(afterRetry.intervalDays <= base.intervalDays, `expected intervalDays (${afterRetry.intervalDays}) <= base (${base.intervalDays})`);
  assert.ok(
    !(afterRetry.distinctCorrectDays || []).includes(todayKey),
    'isRelearningRetry must not add today to distinctCorrectDays'
  );
});

test('v22.4.1 FSRS-6 duplicate same-day same-rating call is idempotent (no double-increment of reps or lapses)', () => {
  const t0 = Date.UTC(2026, 11, 18, 4, 0, 0);
  const t1 = Date.UTC(2026, 11, 18, 4, 1, 0);

  const initial = {
    ...createFsrsCard(Date.UTC(2026, 11, 10)),
    d: 5.0,
    s: 8.0,
    reps: 2,
    lapses: 0,
    lastReviewMs: Date.UTC(2026, 11, 10)
  };

  const firstMiss = scheduleFsrsReview(initial, 1, { nowMs: t0, cardKey: 'alleviate', enableFuzz: false });
  const dupMiss = scheduleFsrsReview(firstMiss, 1, { nowMs: t1, cardKey: 'alleviate', enableFuzz: false });
  assert.equal(dupMiss.reps, firstMiss.reps, 'duplicate same-day Again must not double-increment reps');
  assert.equal(dupMiss.lapses, firstMiss.lapses, 'duplicate same-day Again must not double-increment lapses');

  const firstGood = scheduleFsrsReview(initial, 3, { nowMs: t0, cardKey: 'bolster', enableFuzz: false });
  const dupGood = scheduleFsrsReview(firstGood, 3, { nowMs: t1, cardKey: 'bolster', enableFuzz: false });
  assert.equal(dupGood.reps, firstGood.reps, 'duplicate same-day Good must not double-increment reps');
  assert.equal(dupGood.lapses, firstGood.lapses, 'duplicate same-day Good must not change lapses');
});

test('v22.4.1 FSRS-6 new-card Again (1) increments lapses and consecutiveMisses', () => {
  const nowMs = Date.UTC(2026, 11, 18, 5, 0, 0);
  const brandNew = createFsrsCard(nowMs);
  assert.equal(brandNew.reps, 0);
  assert.equal(brandNew.lapses, 0);
  assert.equal(brandNew.consecutiveMisses, 0);

  const afterAgain = scheduleFsrsReview(brandNew, 1, { nowMs, cardKey: 'ephemeral', enableFuzz: false });
  assert.ok(afterAgain.lapses >= 1, `expected new-card Again to increment lapses, got ${afterAgain.lapses}`);
  assert.ok(afterAgain.consecutiveMisses >= 1, `expected new-card Again to increment consecutiveMisses, got ${afterAgain.consecutiveMisses}`);
});

// ============================================================================
// 2. Battle Report Full Vocab Telemetry & Compaction Safety (core.mjs)
// ============================================================================

test('v22.4.1 buildBattleReport exports fsrs_state, fsrs_state_summary, and vocab_audit_log', () => {
  const now = new Date('2026-12-18T06:00:00Z');
  const session = {
    id: 'sess-v2241',
    packId: 'pack-2026-12-18',
    mode: 'daily',
    startedAt: '2026-12-18T05:30:00Z',
    endedAt: '2026-12-18T06:00:00Z'
  };
  const items = [
    { id: 'w-1', kind: 'word', module: 'words', target: 'mitigate', meaning: 'make less severe' }
  ];
  const attempts = [
    {
      id: 'att-1',
      sessionId: 'sess-v2241',
      itemId: 'w-1',
      status: 'N',
      answer: 'make worse',
      at: '2026-12-18T05:35:00Z'
    }
  ];
  const fsrsState = {
    mitigate: {
      d: 6.4,
      s: 1.1,
      reps: 3,
      lapses: 1,
      intervalDays: 1,
      consecutiveMisses: 1,
      distinctCorrectDays: ['2026-12-10'],
      reviewLog: [{ date: '2026-12-18', rating: 1, s: 1.1, d: 6.4 }]
    }
  };
  const vocabularyAttempts = [
    {
      id: 'va-1',
      taskId: 'vt-1',
      target: 'mitigate',
      type: 'contextual_cloze',
      correct: false,
      selected: 'aggravate',
      at: '2026-12-18T05:36:00Z'
    }
  ];

  const report = buildBattleReport({
    session,
    attempts,
    items,
    now,
    fsrsState,
    vocabularyAttempts
  });

  assert.ok(report.fsrs_state && typeof report.fsrs_state === 'object', 'report.fsrs_state should be exported');
  const exportedCard = report.fsrs_state.mitigate || Object.values(report.fsrs_state)[0];
  assert.ok(exportedCard, 'fsrs_state should contain the tracked card');
  assert.ok(Array.isArray(exportedCard.reviewLog), 'fsrs_state card should include reviewLog');
  assert.equal(exportedCard.intervalDays, 1);
  assert.equal(exportedCard.lapses, 1);
  assert.equal(exportedCard.s, 1.1);
  assert.equal(exportedCard.d, 6.4);

  assert.ok(report.fsrs_state_summary && typeof report.fsrs_state_summary === 'object', 'report.fsrs_state_summary should be exported');
  assert.ok(Array.isArray(report.vocab_audit_log), 'report.vocab_audit_log should be an array');
  assert.ok(report.vocab_audit_log.length >= 1, 'vocab_audit_log should contain vocabulary attempts');
});

test('v22.4.1 buildCentralFeedbackPacket includes fsrs_state_summary, vocab_audit_log, and spelling_evidence', () => {
  const report = buildBattleReport({
    session: {
      id: 'sess-fb',
      packId: 'pack-fb',
      mode: 'daily',
      startedAt: '2026-12-18T05:00:00Z',
      endedAt: '2026-12-18T05:20:00Z'
    },
    items: [{ id: 'w-fb', kind: 'word', module: 'words', target: 'resilient' }],
    attempts: [{ id: 'a-fb', sessionId: 'sess-fb', itemId: 'w-fb', status: 'K', answer: 'resilient', at: '2026-12-18T05:05:00Z' }],
    fsrsState: {
      resilient: { d: 4.8, s: 12.5, reps: 4, lapses: 0, intervalDays: 12, reviewLog: [{ date: '2026-12-18', rating: 3 }] }
    },
    vocabularyAttempts: [
      { id: 'va-fb', taskId: 'vt-fb', target: 'resilient', type: 'meaning_match', correct: true, at: '2026-12-18T05:06:00Z' }
    ],
    spellingAttempts: [
      { id: 'sp-1', target: 'resilient', firstAnswer: 'resilient', firstCheck: { status: 'correct' } }
    ],
    now: new Date('2026-12-18T05:20:00Z')
  });

  const feedback = buildCentralFeedback({ report, generatedAt: '2026-12-18T05:21:00Z' });
  assert.ok('fsrs_state_summary' in feedback && feedback.fsrs_state_summary !== undefined, 'feedback should include fsrs_state_summary');
  assert.ok('vocab_audit_log' in feedback && Array.isArray(feedback.vocab_audit_log), 'feedback should include vocab_audit_log');
  assert.ok('spelling_evidence' in feedback && feedback.spelling_evidence !== undefined, 'feedback should include spelling_evidence');
});

test('v22.4.1 correction_attempt: true rows are excluded from ratings_summary.K, review_items.stronger_recall, buildMasteryAnalytics independentCorrect, and replayFsrsShadowHistory', () => {
  const now = new Date('2026-12-18T07:00:00Z');
  const session = {
    id: 'sess-corr',
    packId: 'pack-corr',
    mode: 'daily',
    startedAt: '2026-12-18T06:30:00Z',
    endedAt: '2026-12-18T07:00:00Z'
  };
  const items = [
    { id: 'item-miss', kind: 'word', module: 'words', target: 'catalyst' },
    { id: 'item-clean', kind: 'word', module: 'words', target: 'lucid' }
  ];
  const attempts = [
    {
      id: 'att-miss-1',
      sessionId: 'sess-corr',
      itemId: 'item-miss',
      status: 'N',
      answer: 'wrong',
      at: '2026-12-18T06:31:00Z'
    },
    {
      id: 'att-miss-corr',
      sessionId: 'sess-corr',
      itemId: 'item-miss',
      status: 'K',
      answer: 'catalyst',
      correction_attempt: true,
      correction_of: 'att-miss-1',
      at: '2026-12-18T06:32:00Z'
    },
    {
      id: 'att-clean-1',
      sessionId: 'sess-corr',
      itemId: 'item-clean',
      status: 'K',
      answer: 'lucid',
      at: '2026-12-18T06:33:00Z'
    }
  ];

  const report = buildBattleReport({ session, attempts, items, now });
  assert.equal(report.ratings_summary.K, 1, 'correction_attempt K must not inflate ratings_summary.K');
  assert.ok(!report.review_items.stronger_recall.includes('item-miss'), 'correction_attempt must not enter review_items.stronger_recall');
  assert.ok(report.review_items.stronger_recall.includes('item-clean'), 'authentic K should enter review_items.stronger_recall');

  const mastery = buildMasteryAnalytics({ items, attempts, sessions: [session], now });
  assert.equal(mastery.evidence.independentCorrect, 1, 'correction_attempt must not count as independentCorrect');

  const shadow = replayFsrsShadowHistory(attempts, now);
  assert.equal(shadow.qualifiedIndependentEvents, 2, 'correction_attempt must be excluded from replayFsrsShadowHistory qualifiedIndependentEvents');
  assert.ok(shadow.excludedNonIndependentOrUnrated >= 1, 'correction_attempt must increment excludedNonIndependentOrUnrated');
});

test('v22.4.1 compactStateForStorage keeps the latest report full and unstripped while compacting older reports', () => {
  const olderReport = {
    schema_version: '2.0',
    report_id: 'rep-old',
    session_id: 'sess-old',
    created_at: '2026-12-16T10:00:00Z',
    app_version: '22.4.1',
    active_seconds: 600,
    mode: 'daily',
    pack_id: 'pack-16',
    total_rated_attempts: 10,
    ratings_summary: { K: 7, V: 2, N: 1 },
    sync_status: 'local',
    attempts: [{ attempt_id: 'a-old' }],
    fsrs_state: { oldword: { s: 4, d: 5 } },
    vocab_audit_log: [{ id: 'va-old' }]
  };
  const latestReport = {
    schema_version: '2.0',
    report_id: 'rep-latest',
    session_id: 'sess-latest',
    created_at: '2026-12-18T10:00:00Z',
    app_version: '22.4.1',
    active_seconds: 900,
    mode: 'daily',
    pack_id: 'pack-18',
    total_rated_attempts: 15,
    ratings_summary: { K: 12, V: 2, N: 1 },
    sync_status: 'local',
    attempts: [{ attempt_id: 'a-latest' }],
    fsrs_state: { mitigate: { s: 1.1, d: 6.4, reviewLog: [{ rating: 1 }] } },
    vocab_audit_log: [{ id: 'va-latest', target: 'mitigate' }]
  };

  const compacted = compactStateForStorage({ reports: [olderReport, latestReport] });
  assert.equal(compacted.reports.length, 2);

  const keptOlder = compacted.reports[0];
  const keptLatest = compacted.reports[1];
  assert.equal(keptOlder.report_id, 'rep-old');
  assert.equal(keptOlder.attempts, undefined, 'older report should be compacted/stripped');
  assert.equal(keptOlder.fsrs_state, undefined, 'older report fsrs_state should be compacted/stripped');

  assert.equal(keptLatest.report_id, 'rep-latest');
  assert.deepEqual(keptLatest.attempts, latestReport.attempts, 'latest report attempts must remain unstripped');
  assert.deepEqual(keptLatest.fsrs_state, latestReport.fsrs_state, 'latest report fsrs_state must remain unstripped');
  assert.deepEqual(keptLatest.vocab_audit_log, latestReport.vocab_audit_log, 'latest report vocab_audit_log must remain unstripped');
});

test('v22.4.1 buildSpellingSummary treats case_or_punctuation consistently with spellingPassed', () => {
  const casePunctCheck = { status: 'case_or_punctuation' };
  assert.equal(spellingPassed(casePunctCheck), true);

  const summary = buildSpellingSummary([
    {
      target: 'bureaucracy',
      firstAnswer: 'Bureaucracy.',
      firstCheck: { status: 'case_or_punctuation' }
    },
    {
      target: 'accommodate',
      firstAnswer: 'acomodate',
      firstCheck: { status: 'incorrect', errorType: 'double_letter' },
      retryAnswer: 'Accommodate',
      retryCheck: { status: 'case_or_punctuation' }
    }
  ]);

  assert.equal(summary.total, 2);
  assert.equal(summary.firstCorrect, 1, 'case_or_punctuation should count as firstCorrect');
  assert.equal(summary.firstIncorrect, 1, 'case_or_punctuation should not count as firstIncorrect');
  assert.equal(summary.retryCorrect, 1, 'case_or_punctuation should count as retryCorrect');
});

// ============================================================================
// 3. Anti-Spoiler, Syllable Mask & Flagship FSRS-6 Fields
// ============================================================================

test('v22.4.1 shouldHideVocabTargetHeader hides audio_word_recognition and catches inflected target words', () => {
  assert.equal(
    shouldHideVocabTargetHeader({
      type: 'audio_word_recognition',
      target: 'mitigate',
      prompt: 'Listen and choose the matching word.',
      options: [{ text: 'mitigate' }, { text: 'aggravate' }]
    }),
    true,
    'audio_word_recognition must hide target header'
  );

  assert.equal(
    shouldHideVocabTargetHeader({
      type: 'context_fill',
      target: 'mitigate',
      prompt: 'The new policy is aimed at mitigating flood risk.',
      options: [{ text: 'mitigating' }, { text: 'aggravating' }]
    }),
    true,
    'inflected target word in options/prompt must trigger target header hiding'
  );
});

test('v22.4.1 scheduleInSessionDelayedRetry handles definition_recognition without breaking options and masks inflections without corrupting unrelated words like actually', () => {
  const defRecTask = {
    id: 'task-def-rec',
    type: 'definition_recognition',
    target: 'ephemeral',
    prompt: 'Choose the meaning of "ephemeral".',
    options: [
      { id: 'a', text: 'lasting for a very short time', correct: true },
      { id: 'b', text: 'permanently fixed', correct: false }
    ]
  };
  const q1 = scheduleInSessionDelayedRetry([defRecTask, { id: 't2' }, { id: 't3' }, { id: 't4' }], 0, defRecTask, { delayGap: 2 });
  const retryDef = q1.find((item) => item.id === 'task-def-rec__retry');
  assert.ok(retryDef, 'definition_recognition retry task should be scheduled');
  assert.equal(retryDef.options.length, 2, 'definition_recognition options must remain intact');
  assert.ok(retryDef.prompt.includes('ephemeral'), 'definition_recognition prompt should retain target word when options are meanings');

  const inflectionTask = {
    id: 'task-act',
    type: 'contextual_cloze',
    target: 'act',
    prompt: 'She actually acted quickly during the crisis.',
    options: [
      { id: 'a', text: 'acted', correct: true },
      { id: 'b', text: 'slept', correct: false }
    ]
  };
  const q2 = scheduleInSessionDelayedRetry([inflectionTask, { id: 't2' }], 0, inflectionTask, { delayGap: 1 });
  const retryInflect = q2.find((item) => item.id === 'task-act__retry');
  assert.ok(retryInflect, 'contextual_cloze retry task should be scheduled');
  assert.ok(retryInflect.prompt.includes('actually'), `must not corrupt unrelated word "actually": ${retryInflect.prompt}`);
  assert.ok(!/\bacted\b/i.test(retryInflect.prompt), `must mask inflected form "acted": ${retryInflect.prompt}`);
});

test('v22.4.1 createSpellingHintLadderBar Step 2 does not leak the unmasked target word', () => {
  const prevDoc = globalThis.document;
  globalThis.document = createMockDocument();
  try {
    const word = 'perseverance';
    const bar = createSpellingHintLadderBar(word);
    assert.ok(bar, 'hint ladder bar should render with mock document');
    const row = bar.children[0];
    const output = bar.children[1];
    const [btn1, btn2] = row.children;

    btn1.click();
    assert.equal(btn2.disabled, false, 'Step 1 should unlock Step 2');
    btn2.click();

    const text = String(output.textContent || '');
    const stripped = text.toLowerCase().replace(/[^a-z]/g, '');
    assert.ok(
      !text.toLowerCase().includes(word) && !stripped.includes(word),
      `Step 2 hint must not leak the full unmasked target word "${word}", got: "${text}"`
    );
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});

test('v22.4.1 computeFsrsRetrievability uses FSRS-6 decay -0.1542 and computeFsrsStabilityTiers reads card.s', () => {
  const decay = -0.1542;
  const factor = Math.pow(0.9, 1 / decay) - 1;
  const expectedAt2S = Math.pow(1 + factor * 2, decay);
  const actualAt2S = computeFsrsRetrievability(20, 10);

  assert.ok(
    Math.abs(actualAt2S - expectedAt2S) < 0.001,
    `expected FSRS-6 decay -0.1542 retrievability ${expectedAt2S.toFixed(5)}, got ${actualAt2S.toFixed(5)}`
  );

  const legacyFactor = Math.pow(0.9, 1 / -0.5) - 1;
  const legacyAt2S = Math.pow(1 + legacyFactor * 2, -0.5);
  assert.ok(
    Math.abs(actualAt2S - legacyAt2S) > 0.003,
    'retrievability should differ from legacy FSRS-4.5 decay -0.5'
  );

  const tiers = computeFsrsStabilityTiers({
    fsrsState: {
      alpha: { s: 45 },
      beta: { s: 12 },
      gamma: { s: 2.5 }
    },
    items: []
  });
  assert.equal(tiers.mastered, 1, 'card.s >= 30 should count as mastered');
  assert.equal(tiers.consolidating, 1, 'card.s in [7, 30) should count as consolidating');
  assert.equal(tiers.shortTerm, 1, 'card.s < 7 should count as shortTerm');
});

test('v22.4.1 buildComicAttemptPayload extracts string id from recording objects instead of "[object Object]"', () => {
  const payload = buildComicAttemptPayload({
    prompt: { id: 'comic-1', mode: 'missing_panel', obligatory_words: ['mitigate', 'resilient'] },
    session: { startedAt: Date.UTC(2026, 11, 18, 6, 0, 0), tappedWords: ['mitigate'] },
    packId: 'pack-2026-12-18',
    recordingIds: [
      { id: 'rec-obj-1', mimeType: 'audio/webm' },
      'rec-str-2',
      { recordingId: 'rec-obj-3' }
    ]
  });

  assert.ok(Array.isArray(payload.recording_ids || payload.recordingIds), 'recording ids should be an array');
  const ids = payload.recording_ids || payload.recordingIds;
  assert.ok(!ids.includes('[object Object]'), `recording ids must not contain "[object Object]": ${JSON.stringify(ids)}`);
  assert.ok(ids.includes('rec-obj-1'), `expected extracted object id "rec-obj-1" in ${JSON.stringify(ids)}`);
  assert.ok(ids.includes('rec-str-2'), `expected plain string id "rec-str-2" in ${JSON.stringify(ids)}`);
});

// ============================================================================
// 4. Static app.js Guards
// ============================================================================

test('v22.4.1 app.js declares const lookalikes = findLookAlikeWords BEFORE if (leechNow) (TDZ eliminated)', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const lookalikesMatch = /const\s+lookalikes\s*=\s*findLookAlikeWords\b/.exec(appSrc);
  const leechIfMatch = /if\s*\(\s*leechNow\s*\)/.exec(appSrc);

  assert.ok(lookalikesMatch, 'app.js must declare const lookalikes = findLookAlikeWords(...)');
  assert.ok(leechIfMatch, 'app.js must contain if (leechNow)');
  assert.ok(
    lookalikesMatch.index < leechIfMatch.index,
    `const lookalikes = findLookAlikeWords (idx ${lookalikesMatch.index}) must appear before if (leechNow) (idx ${leechIfMatch.index})`
  );
});

test('v22.4.1 app.js wires SLA & audit guards (applyRtPseudoMasteryGuard, burySameDayConfusables, interleaveReviewQueue, classifyErrorCause, redactTransferLeaks)', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const requiredFns = [
    'applyRtPseudoMasteryGuard',
    'burySameDayConfusables',
    'interleaveReviewQueue',
    'classifyErrorCause',
    'redactTransferLeaks'
  ];
  for (const fn of requiredFns) {
    const callPattern = new RegExp(`\\b${fn}\\s*\\(`);
    assert.ok(callPattern.test(appSrc), `app.js must invoke ${fn}(...)`);
  }
});

test('v22.4.1 app.js rebuildJourneyReport passes vocabularyAttempts and fsrsState to buildBattleReport', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const startIdx = appSrc.indexOf('function rebuildJourneyReport(');
  assert.ok(startIdx >= 0, 'app.js must define function rebuildJourneyReport');

  // Extract a generous slice covering rebuildJourneyReport up to the next top-level function declaration
  const tail = appSrc.slice(startIdx);
  const nextFnMatch = /\nfunction\s+[a-zA-Z0-9_$]+\s*\(/.exec(tail.slice(30));
  const body = nextFnMatch ? tail.slice(0, 30 + nextFnMatch.index) : tail.slice(0, 2500);

  assert.ok(body.includes('buildBattleReport'), 'rebuildJourneyReport must call buildBattleReport');
  assert.ok(/\bvocabularyAttempts\b/.test(body), 'rebuildJourneyReport must pass vocabularyAttempts to buildBattleReport');
  assert.ok(/\bfsrsState\b/.test(body), 'rebuildJourneyReport must pass fsrsState to buildBattleReport');
});
