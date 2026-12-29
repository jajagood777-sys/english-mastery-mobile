import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  STUDY_ACTIVE_PAGES,
  isStudyActivePage,
  computeSafeTickDeltaMs,
  bjtDateKey,
  sanitizeStudyTimeByDay,
  addBjtDailyStudyMs,
  getBjtWeekDates,
  summarizeWeeklyStudyTime,
  formatStudyDurationZh
} from '../p1-study-timer-engine.mjs';
import {
  buildWakeupDialogueTurns,
  createWakeupDialogueDiscoveryCard
} from '../p1-wakeup-dialogue-stage.mjs';
import { APP_VERSION, migrateBackupPayload, mergeBackupState, homeSummary } from '../core.mjs';
import { computeStateProgressScore } from '../state-mirror.mjs';

test('v22.19.1 Bug 1: wakeup dialogue card uses sequential onSpeakSequence with stop toggle', async () => {
  const task = {
    id: 'w_test_1',
    target: 'alleviate',
    meaningZh: '缓解',
    example: 'Daily walks can alleviate stress after work.',
    is_dormant_wakeup: true
  };
  const turns = buildWakeupDialogueTurns(task);
  assert.equal(turns.length, 2);
  assert.equal(turns.flatMap(t => [t.a, t.b]).length, 4);

  const stageSrc = fs.readFileSync(new URL('../p1-wakeup-dialogue-stage.mjs', import.meta.url), 'utf8');
  assert.match(stageSrc, /onSpeakSequence/);
  assert.match(stageSrc, /onStopSpeech/);
  assert.match(stageSrc, /Stop Audio/);

  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appSrc, /async function speakDialogueSequence/);
  assert.match(appSrc, /onSpeakSequence:[\s\S]{0,80}speakDialogueSequence/);
  assert.match(appSrc, /onStopSpeech:[\s\S]{0,40}stopSpeech/);
});

test('v22.19.1 Bug 2: Journey stepper ribbon only marks genuinely completed stages as done (no idx < j.index)', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const start = appSrc.indexOf('function renderJourneyFlowRibbon');
  assert.ok(start > 0, 'renderJourneyFlowRibbon should exist');
  const snippet = appSrc.slice(start, start + 2600);
  assert.match(snippet, /const isDone\s*=\s*\(j\.completed\s*\|\|\s*\[\]\)\.some\(c\s*=>\s*c\.stage\s*===\s*step\s*&&\s*\(c\.status\s*===\s*['"]completed['"]\s*\|\|\s*c\.status\s*===\s*['"]partial['"]\)\);/);
  assert.doesNotMatch(snippet, /isDone\s*=.*idx\s*<\s*j\.index/);
  assert.match(snippet, /yd-live-study-timer/);
});

test('v22.19.1 Upgrade 3: study timer engine covers all study pages, clamps mobile ticks to 5s, and aggregates BJT Mon-Sun weekly totals', () => {
  assert.equal(APP_VERSION, '22.19.1');
  for (const p of ['vocabulary', 'spelling', 'reading', 'speech', 'complexLab', 'transfer', 'companion', 'storyPractice', 'practice']) {
    assert.equal(isStudyActivePage(p), true, `expected ${p} to be active study page`);
  }
  assert.equal(isStudyActivePage('home'), false);
  assert.equal(isStudyActivePage('progress'), false);
  assert.equal(isStudyActivePage('settings'), false);

  // Mobile Safari throttled tick clamp: 3.5s preserved, 25s clamped to 5s
  assert.equal(computeSafeTickDeltaMs(1000, 4500), 3500);
  assert.equal(computeSafeTickDeltaMs(1000, 26000), 5000);
  assert.equal(computeSafeTickDeltaMs(5000, 4000), 0);

  // BJT week calculation (2026-12-09 is Wednesday in BJT -> Monday is 2026-12-07, Sunday is 2026-12-13)
  const wedBjt = new Date('2026-12-09T11:00:00Z'); // 19:00 BJT Wed
  assert.equal(bjtDateKey(wedBjt), '2026-12-09');
  const week = getBjtWeekDates(wedBjt);
  assert.equal(week.length, 7);
  assert.equal(week[0], '2026-12-07');
  assert.equal(week[6], '2026-12-13');

  let byDay = {};
  byDay = addBjtDailyStudyMs(byDay, 120000, new Date('2026-12-07T02:00:00Z')); // Mon 10:00 BJT
  byDay = addBjtDailyStudyMs(byDay, 180000, wedBjt); // Wed 19:00 BJT
  const summary = summarizeWeeklyStudyTime({
    sessions: [{ startedAt: '2026-12-08T04:00:00Z', endedAt: '2026-12-08T04:10:00Z', activeMs: 600000, activeByDay: { '2026-12-08': 600000 } }],
    studyTimeByDay: byDay
  }, wedBjt);
  assert.equal(summary.todayMs, 180000);
  assert.equal(summary.weekMs, 900000); // 2m + 10m + 3m = 15m
  assert.equal(summary.weekMinutes, 15);
  assert.equal(summary.daily.filter(d => d.ms > 0).length, 3);
  assert.match(formatStudyDurationZh(summary.weekMs), /15m\s*00s/);
});

test('v22.19.1 persistence: studyTimeByDay, spellingMs, complexLabMs survive migrateBackupPayload, mergeBackupState, homeSummary, and computeStateProgressScore', () => {
  const now = new Date('2026-12-09T11:00:00Z');
  const raw = {
    version: 4.3,
    items: [],
    attempts: [],
    sessions: [],
    studyTimeByDay: { '2026-12-09': 300000 },
    dailyJourney: {
      packId: 'p1',
      steps: ['vocabulary', 'spelling', 'complexLab'],
      index: 1,
      startedAt: '2026-12-09T10:00:00Z',
      spellingMs: 120000,
      spellingActiveByDay: { '2026-12-09': 120000 },
      complexLabMs: 60000,
      complexLabActiveByDay: { '2026-12-09': 60000 }
    }
  };
  const migrated = migrateBackupPayload(raw);
  assert.equal(migrated.studyTimeByDay['2026-12-09'], 300000);
  assert.equal(migrated.dailyJourney.spellingMs, 120000);
  assert.equal(migrated.dailyJourney.complexLabMs, 60000);

  const summary = homeSummary(migrated, now);
  assert.equal(summary.todayMinutes, 8); // (300s + 120s + 60s) / 60 = 8 min

  const merged = mergeBackupState(migrated, {
    items: [], attempts: [], sessions: [],
    studyTimeByDay: { '2026-12-08': 240000, '2026-12-09': 420000 }
  });
  assert.equal(merged.studyTimeByDay['2026-12-08'], 240000);
  assert.equal(merged.studyTimeByDay['2026-12-09'], 420000);

  const baseScore = computeStateProgressScore({ items: [], attempts: [], sessions: [] });
  const withTimeScore = computeStateProgressScore(merged);
  assert.ok(withTimeScore > baseScore, 'studyTimeByDay should contribute to IDB recovery progress score');

  const swSrc = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(swSrc, /english-cultivation-static-v22\.19\.1/);
  assert.match(swSrc, /\.\/p1-study-timer-engine\.mjs/);
});
