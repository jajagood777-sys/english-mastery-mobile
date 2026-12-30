import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  APP_VERSION,
  buildBattleReport,
  battleReportMarkdown,
  buildCentralLearningFeedback,
  collectReadingMarkEvidence,
  compactStateForStorage,
  compareAnswer,
} from '../core.mjs';
import { createClipPlayer } from '../speech-clips.mjs';
import { parseHarvestAiGlossResponse } from '../reading-harvest.mjs';
import { buildStageCheckpointReport } from '../p1-stage-checkpoint-report.mjs';
import { STUDY_ACTIVE_PAGES, isStudyActivePage } from '../p1-study-timer-engine.mjs';

const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const speechClipsSrc = fs.readFileSync(new URL('../speech-clips.mjs', import.meta.url), 'utf8');
const swSrc = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const pkgJson = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

function extractFunctionSlice(src, signature, nextAnchor, fallbackLen = 1200) {
  const start = src.indexOf(signature);
  assert.ok(start >= 0, `Expected ${signature} in source`);
  const end = nextAnchor ? src.indexOf(nextAnchor, start + signature.length) : -1;
  return src.slice(start, end > start ? end : start + fallbackLen);
}

test('v22.38.0 version alignment across package.json, sw.js, and APP_VERSION (with static-v19.5.1 anchor)', () => {
  assert.equal(pkgJson.version, '22.38.0');
  assert.equal(APP_VERSION, '22.38.0');
  assert.match(swSrc, /english-cultivation-static-v22\.38\.0/);
  assert.match(swSrc, /static-v19\.5\.1/);
  assert.match(swSrc, /\.\/release-safety\.mjs/);
});

test('v22.38.0 P0: Listening pre-script "Check Weak Forms" does not set s.promptUsed = true', () => {
  const idx = appSrc.indexOf('const checkMicroCloze=');
  assert.ok(idx >= 0, 'Expected checkMicroCloze in app.js');
  const snippet = appSrc.slice(idx, idx + 450);
  assert.match(snippet, /s\.step\s*=\s*['"]revealed['"]/);
  assert.doesNotMatch(snippet, /s\.promptUsed\s*=\s*true/);
});

test('v22.38.0 P0: revealAnswer preserves existing s.viewedAnswer = true instead of overwriting with skipped', () => {
  const slice = extractFunctionSlice(appSrc, 'function revealAnswer(', '\nfunction ', 450);
  assert.doesNotMatch(slice, /s\.viewedAnswer\s*=\s*Boolean\(\s*skipped\s*\)\s*;/);
  assert.match(
    slice,
    /s\.viewedAnswer\s*=\s*(?:Boolean\(\s*(?:s\.viewedAnswer\s*\|\|\s*skipped|skipped\s*\|\|\s*s\.viewedAnswer)\s*\)|(?:Boolean\(s\.viewedAnswer\)|s\.viewedAnswer)\s*\|\|\s*Boolean\(skipped\)|Boolean\(skipped\)\s*\|\|\s*(?:Boolean\(s\.viewedAnswer\)|s\.viewedAnswer))/
  );
});

test('v22.38.0 P0: pickBusyDayMvdQueue output is mapped to item IDs before startSession in app.js', () => {
  const callIdx = appSrc.indexOf('pickBusyDayMvdQueue(');
  assert.ok(callIdx >= 0, 'Expected pickBusyDayMvdQueue() call in app.js');
  const snippet = appSrc.slice(callIdx, callIdx + 260);
  assert.match(snippet, /\.map\([^)]*\.id\b/);
  assert.doesNotMatch(snippet, /queue\s*:\s*q\s*[,}]/);
});

test('v22.38.0 P1: createClipPlayer accepts and applies getPlaybackRate to audio playbackRate', () => {
  assert.equal(typeof createClipPlayer, 'function');
  const player = createClipPlayer({ getPlaybackRate: () => 0.85 });
  assert.equal(typeof player.speak, 'function');
  assert.equal(typeof player.speakSegments, 'function');
  assert.match(speechClipsSrc, /getPlaybackRate/);
  assert.match(speechClipsSrc, /\.playbackRate\s*=/);
  assert.match(appSrc, /createClipPlayer\([^)]*getPlaybackRate/);
});

test('v22.38.0 P0: collectReadingMarkEvidence preserves structured savedGloss object and normalizes add/active -> promote', () => {
  const glossObj = {
    en: 'an instrument for measuring pressure',
    zh: '测量计',
    chunk: 'pressure gauge',
    phrases: ['pressure gauge', 'fuel gauge'],
  };
  const rows = collectReadingMarkEvidence(
    [
      {
        id: 'mark:1',
        readingId: 'read:1',
        wordText: 'gauge',
        normalizedWord: 'gauge',
        savedGloss: glossObj,
        harvestTier: 'add',
      },
      {
        id: 'mark:2',
        readingId: 'read:1',
        wordText: 'resilient',
        normalizedWord: 'resilient',
        savedGloss: 'able to recover quickly',
        harvestTier: 'active',
      },
      {
        id: 'mark:3',
        readingId: 'read:1',
        wordText: 'trivial',
        normalizedWord: 'trivial',
        harvestTier: 'passive',
      },
      {
        id: 'mark:4',
        readingId: 'read:1',
        wordText: 'obsolete',
        normalizedWord: 'obsolete',
        harvestTier: 'drop',
      },
    ],
    [{ id: 'read:1', title: 'Engineering Notes' }],
    []
  );

  const r1 = rows.find(r => r.markId === 'mark:1');
  const r2 = rows.find(r => r.markId === 'mark:2');
  const r3 = rows.find(r => r.markId === 'mark:3');
  const r4 = rows.find(r => r.markId === 'mark:4');

  assert.equal(typeof r1.savedGloss, 'object');
  assert.notEqual(r1.savedGloss, '[object Object]');
  assert.equal(r1.savedGloss.en, 'an instrument for measuring pressure');
  assert.equal(r1.savedGloss.chunk, 'pressure gauge');
  assert.equal(r1.harvestTier, 'promote');

  assert.equal(r2.savedGloss, 'able to recover quickly');
  assert.equal(r2.harvestTier, 'promote');
  assert.equal(r3.harvestTier, 'passive');
  assert.equal(r4.harvestTier, 'drop');
});

test('v22.38.0 P1: isUkUsSpellingVariant matches punctuated tokens ("colour, centre" vs "color, center")', () => {
  const res1 = compareAnswer('colour, centre', 'color, center');
  assert.equal(res1.status, 'correct');
  assert.equal(res1.variant_accepted, true);

  const res2 = compareAnswer('We must realise, organise, and analyse.', 'We must realize, organize, and analyze.');
  assert.equal(res2.status, 'correct');
  assert.equal(res2.variant_accepted, true);

  const mismatch = compareAnswer('colour, cat', 'color, dog');
  assert.equal(mismatch.status, 'incorrect');
});

test('v22.38.0 P1: buildBattleReport populates passage_metrics[].observedWpm from readingMs and readingMsById', () => {
  const words120 = Array.from({ length: 120 }, () => 'resilient').join(' ');
  const session = {
    id: 'sess-wpm',
    startedAt: '2026-12-18T01:00:00Z',
    endedAt: '2026-12-18T01:05:00Z',
    activeMs: 180000,
    mode: 'journey',
  };

  const singleReport = buildBattleReport({
    session,
    attempts: [],
    readings: [{ id: 'r1', title: 'Passage One', text: words120 }],
    readingMs: 60000,
    now: new Date('2026-12-18T01:05:00Z'),
  });
  const pmSingle = singleReport.reading_analysis.passage_metrics[0];
  assert.equal(typeof pmSingle.observedWpm, 'number');
  assert.ok(pmSingle.observedWpm >= 110 && pmSingle.observedWpm <= 130, `Expected ~120 WPM, got ${pmSingle.observedWpm}`);

  const multiReport = buildBattleReport({
    session,
    attempts: [],
    readings: [
      { id: 'r1', title: 'Passage One', text: words120 },
      { id: 'r2', title: 'Passage Two', text: words120 },
    ],
    readingMsById: { r1: 60000, r2: 120000 },
    now: new Date('2026-12-18T01:05:00Z'),
  });
  const pm1 = multiReport.reading_analysis.passage_metrics.find(p => p.readingId === 'r1');
  const pm2 = multiReport.reading_analysis.passage_metrics.find(p => p.readingId === 'r2');
  assert.equal(typeof pm1.observedWpm, 'number');
  assert.equal(typeof pm2.observedWpm, 'number');
  assert.ok(pm1.observedWpm > pm2.observedWpm, `Expected r1 (${pm1.observedWpm}) > r2 (${pm2.observedWpm})`);
});

test('v22.38.0 P0: buildBattleReport excludes correction_attempt rows from mode_breakdown', () => {
  const session = {
    id: 'sess-mb',
    startedAt: '2026-12-18T01:00:00Z',
    endedAt: '2026-12-18T01:03:00Z',
    activeMs: 180000,
    mode: 'journey',
  };
  const report = buildBattleReport({
    session,
    items: [
      { id: 'w1', kind: 'word', target: 'resilient' },
      { id: 's1', kind: 'sentence', text: 'Stay focused under pressure.' },
      { id: 'l1', kind: 'sentence', module: 'listening', text: 'She had to leave early.' },
    ],
    attempts: [
      { id: 'a1', sessionId: 'sess-mb', itemId: 'w1', kind: 'word', status: 'N', answer: 'resilent', at: '2026-12-18T01:01:00Z' },
      { id: 'a1-fix', sessionId: 'sess-mb', itemId: 'w1', kind: 'word', status: 'K', answer: 'resilient', correction_attempt: true, correction_of: 'a1', at: '2026-12-18T01:01:15Z' },
      { id: 'a2', sessionId: 'sess-mb', itemId: 's1', kind: 'sentence', status: 'K', answer: 'Stay focused under pressure.', at: '2026-12-18T01:02:00Z' },
      { id: 'a3-fix', sessionId: 'sess-mb', itemId: 'l1', kind: 'sentence', promptType: 'listening', status: 'K', answer: 'She had to leave early.', correction_attempt: true, at: '2026-12-18T01:02:30Z' },
    ],
    now: new Date('2026-12-18T01:03:00Z'),
  });
  assert.equal(report.mode_breakdown.words, 1);
  assert.equal(report.mode_breakdown.sentences, 1);
  assert.equal(report.mode_breakdown.listening, 0);
});

test('v22.38.0 P1: battleReportMarkdown includes Listening Diagnostics section when diagnostics exist', () => {
  const report = buildBattleReport({
    session: {
      id: 'sess-ld',
      startedAt: '2026-12-18T02:00:00Z',
      endedAt: '2026-12-18T02:05:00Z',
      activeMs: 300000,
      mode: 'journey',
    },
    attempts: [],
    listeningDiagnostics: [
      {
        id: 'ld-1',
        itemId: 's-1',
        target: 'She had to leave early.',
        cause: 'weak_form',
        note: 'missed weak form "had to"',
        at: '2026-12-18T02:02:00Z',
      },
    ],
    now: new Date('2026-12-18T02:05:00Z'),
  });
  const md = battleReportMarkdown(report);
  assert.match(md, /Listening Diagnostics/i);
  assert.match(md, /s-1/);
});

test('v22.38.0 P0: compactStateForStorage preserves sync_status: "NOT_SUBMITTED" reports unstripped', () => {
  const olderSubmitted = {
    report_id: 'report:old-sub',
    session_id: 'old-sub',
    created_at: '2026-12-16T01:00:00Z',
    app_version: '22.38.0',
    sync_status: 'SUBMITTED',
    attempts: [{ attempt_id: 'a-old' }],
    reading_analysis: { mark_count: 1, marks: [{ markId: 'm-old' }] },
  };
  const olderUnsynced = {
    report_id: 'report:old-unsynced',
    session_id: 'old-unsynced',
    created_at: '2026-12-17T01:00:00Z',
    app_version: '22.38.0',
    sync_status: 'NOT_SUBMITTED',
    attempts: [{ attempt_id: 'a-unsynced' }],
    reading_analysis: { mark_count: 1, marks: [{ markId: 'm-unsynced' }] },
  };
  const latestSubmitted = {
    report_id: 'report:latest',
    session_id: 'latest',
    created_at: '2026-12-18T01:00:00Z',
    app_version: '22.38.0',
    sync_status: 'SUBMITTED',
    attempts: [{ attempt_id: 'a-latest' }],
  };

  const compacted = compactStateForStorage(
    { reports: [olderSubmitted, olderUnsynced, latestSubmitted] },
    { aggressive: false }
  );
  const outOldSub = compacted.reports.find(r => r.report_id === 'report:old-sub');
  const outUnsynced = compacted.reports.find(r => r.report_id === 'report:old-unsynced');
  const outLatest = compacted.reports.find(r => r.report_id === 'report:latest');

  assert.equal(outOldSub.attempts, undefined, 'Submitted older report should be compacted');
  assert.ok(Array.isArray(outUnsynced.attempts) && outUnsynced.attempts.length === 1, 'NOT_SUBMITTED report must remain unstripped');
  assert.equal(outUnsynced.reading_analysis?.mark_count, 1);
  assert.ok(Array.isArray(outLatest.attempts) && outLatest.attempts.length === 1, 'Latest report must remain unstripped');
});

test('v22.38.0 P1: parseHarvestAiGlossResponse handles leading whitespace on labeled lines', () => {
  const parsed = parseHarvestAiGlossResponse(
    '   ZH: 测量计\n  EN: an instrument for measuring pressure\n   PHRASES: pressure gauge | fuel gauge\n  TRAP1: gauge a movie\n  TRAP2: heavy gauge'
  );
  assert.ok(parsed);
  assert.equal(parsed.zh, '测量计');
  assert.equal(parsed.en, 'an instrument for measuring pressure');
  assert.deepEqual(parsed.phrases, ['pressure gauge', 'fuel gauge']);
  assert.deepEqual(parsed.traps, ['gauge a movie', 'heavy gauge']);
});

test('v22.38.0 P1: readingRecallQueueFor uses word-boundary cloze without leaking target word in fallback', () => {
  const slice = extractFunctionSlice(appSrc, 'function readingRecallQueueFor(', 'function finishReadingArticle(', 900);
  assert.match(slice, /\\b/);
  assert.doesNotMatch(slice, /Use the marked word [“"]\$\{word\}[”"]/);
});

test('v22.38.0 P0: finishReadingArticle has zero stray renderV19ToolsInMore calls', () => {
  const slice = extractFunctionSlice(appSrc, 'function finishReadingArticle(', 'function renderReadingRecall(', 900);
  assert.doesNotMatch(slice, /renderV19ToolsInMore/);
});

test('v22.38.0 P1: buildStageCheckpointReport includes active_time_by_day and mid-stage activeSession', () => {
  const report = buildStageCheckpointReport({
    stage: 'vocabulary',
    data: {
      items: [],
      sessions: [
        { id: 'sess-1', activeMs: 60000, activeByDay: { '2026-12-18': 60000 } },
      ],
      activeSession: {
        id: 'sess-live',
        journeyId: 'journey-cp-1',
        activeMs: 45000,
        activeByDay: { '2026-12-18': 45000 },
      },
      attempts: [],
    },
    journey: {
      id: 'journey-cp-1',
      startedAt: '2026-12-18T00:00:00Z',
      sessionIds: ['sess-1'],
      vocabularyMs: 30000,
      vocabularyActiveByDay: { '2026-12-18': 30000 },
      steps: ['vocabulary', 'reading'],
      completed: [{ stage: 'vocabulary', status: 'completed', count: 5 }],
    },
    buildBattleReportFn: buildBattleReport,
    appVersion: '22.38.0',
    now: new Date('2026-12-18T00:10:00Z'),
  });

  assert.ok(report, 'Expected checkpoint report');
  assert.ok(report.active_seconds >= 135, `Expected active_seconds >= 135 (incl. mid-stage activeSession), got ${report.active_seconds}`);
  assert.ok(report.active_time_by_day && typeof report.active_time_by_day === 'object', 'Expected active_time_by_day map');
  assert.equal(Number(report.active_time_by_day['2026-12-18']), 135000);
});

test('v22.38.0 P1: STUDY_ACTIVE_PAGES includes "comicTheater" and addActiveInterval uses 5000ms cap in app.js', () => {
  assert.ok(STUDY_ACTIVE_PAGES.includes('comicTheater'), 'STUDY_ACTIVE_PAGES must include comicTheater');
  assert.equal(isStudyActivePage('comicTheater'), true);

  const calls = [...appSrc.matchAll(/addActiveInterval\(([^)\n]+)\)/g)].map(m => m[1]);
  assert.ok(calls.length >= 3, `Expected >= 3 addActiveInterval calls in app.js, found ${calls.length}`);
  for (const args of calls) {
    assert.match(args, /,\s*5000\s*$/, `Expected 5000ms cap on addActiveInterval(${args})`);
  }
});

test('v22.38.0 P1: buildCentralLearningFeedback includes reading_summary and saved_gloss on reading marks', () => {
  const report = buildBattleReport({
    session: {
      id: 'sess-fb',
      startedAt: '2026-12-18T03:00:00Z',
      endedAt: '2026-12-18T03:05:00Z',
      activeMs: 300000,
      mode: 'journey',
    },
    attempts: [],
    readings: [{ id: 'r1', title: 'Story One', text: Array.from({ length: 100 }, () => 'resilient').join(' ') }],
    readingCompletedIds: ['r1'],
    readingMs: 60000,
    readingMarks: [
      {
        id: 'm1',
        readingId: 'r1',
        wordText: 'resilient',
        normalizedWord: 'resilient',
        savedGloss: { en: 'able to recover quickly', zh: '有韧性的' },
        harvestTier: 'promote',
      },
    ],
    now: new Date('2026-12-18T03:05:00Z'),
  });

  const feedback = buildCentralLearningFeedback({ report, generatedAt: '2026-12-18T03:05:00Z' });
  assert.ok(feedback.reading_summary && typeof feedback.reading_summary === 'object', 'Expected reading_summary object');
  assert.equal(feedback.reading_vocabulary_evidence.items.length, 1);
  const item = feedback.reading_vocabulary_evidence.items[0];
  assert.ok(item.saved_gloss, 'Expected saved_gloss on reading_vocabulary_evidence item');
  assert.equal(item.saved_gloss.en, 'able to recover quickly');
});
