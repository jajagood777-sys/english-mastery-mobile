import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBattleReport, battleReportMarkdown, migrateBackupPayload } from '../core.mjs';
import { handoverEntries, zipStore, readZipStore } from '../handover.mjs';
import {
  collectExportableStages,
  buildStageCheckpointReport,
  recordStageCheckpointExport,
  appendCheckpointHeaderToMarkdown,
} from '../p1-stage-checkpoint-report.mjs';

function makeSampleJourneyAndData() {
  const journey = {
    id: 'journey:pack-20261210:1765350000000',
    packId: 'pack-20261210',
    startedAt: '2026-12-10T05:00:00.000Z',
    steps: ['vocabulary', 'reading', 'listening', 'transfer'],
    index: 1,
    completed: [{ stage: 'vocabulary', status: 'completed', count: 20 }],
    sessionIds: [],
    vocabularyMs: 420000,
    vocabularyAttempts: [
      { taskId: 'v1', word: 'resilient', correct: false, at: '2026-12-10T05:05:00.000Z' },
    ],
    readingMs: 180000,
    readingDoneIds: ['r1'],
    readingPartialIds: [],
    readingRecallAttempts: [],
    spellingAttempts: [],
    speechMs: 0,
    speechDoneIds: [],
    speechAttempts: [],
    transferMs: 0,
    transferAttempts: [],
    targetMinutes: 40,
    finishedAt: null,
    stageCheckpoints: {},
  };
  const data = {
    version: 3,
    items: [],
    attempts: [],
    sessions: [],
    reports: [],
    readings: [{ id: 'r1', title: 'Story 1', packId: 'pack-20261210', text: 'Test paragraph.', paragraphs: ['Test paragraph.'] }],
    readingMarks: [{ id: 'm1', readingId: 'r1', wordText: 'mitigate', normalizedWord: 'mitigate', packId: 'pack-20261210' }],
    readingChecks: [],
    readingRetellingAttempts: [],
    dailyPack: { packId: 'pack-20261210', title: 'Day 10 Pack' },
    dailyJourney: journey,
    streamAQueue: [],
    mutedWordsUntil: {},
    masteredVocabWords: [],
  };
  return { journey, data };
}

test('collectExportableStages detects completed and in-progress stages only', () => {
  const { journey, data } = makeSampleJourneyAndData();
  const stages = collectExportableStages(data, journey);
  assert.deepEqual(stages.map(s => s.stage), ['vocabulary', 'reading']);
  assert.equal(stages[0].status, 'completed');
  assert.equal(stages[0].exported, false);
  assert.equal(stages[1].status, 'in_progress');
});

test('buildStageCheckpointReport builds non-destructive partial report and packages valid ZIP', () => {
  const { journey, data } = makeSampleJourneyAndData();
  const report = buildStageCheckpointReport({
    stage: 'vocabulary',
    data,
    journey,
    buildBattleReportFn: buildBattleReport,
    journeyReadings: data.readings,
    journeyReadingMarks: data.readingMarks,
    appVersion: '22.40.0',
  });

  assert.equal(journey.finishedAt, null, 'Journey must remain open after stage checkpoint');
  assert.equal(report.report_scope, 'stage_checkpoint');
  assert.equal(report.is_partial_journey, true);
  assert.equal(report.checkpoint_stage, 'vocabulary');
  assert.equal(report.checkpoint_seq, 1);
  assert.equal(report.journey_id, journey.id);
  assert.equal(report.report_id, `report:${journey.id}:checkpoint:vocabulary`);

  recordStageCheckpointExport(journey, 'vocabulary', report);
  assert.equal(journey.stageCheckpoints.vocabulary.seq, 1);

  const md = appendCheckpointHeaderToMarkdown(battleReportMarkdown(report), report);
  assert.match(md, /Stage Checkpoint Report #1/);
  assert.match(md, /is_partial_journey/);

  const pkg = handoverEntries({ report, feedback: { ok: true }, pack: data.dailyPack });
  const zip = zipStore(pkg.entries);
  const reread = readZipStore(zip.bytes);
  const manifest = reread.find(e => e.name === 'manifest.json');
  assert.ok(manifest, 'Stage checkpoint ZIP must include manifest.json');
});

test('migrateBackupPayload preserves dailyJourney.stageCheckpoints across restart round-trip', () => {
  const { journey, data } = makeSampleJourneyAndData();
  const report = buildStageCheckpointReport({
    stage: 'reading',
    data,
    journey,
    buildBattleReportFn: buildBattleReport,
    journeyReadings: data.readings,
    journeyReadingMarks: data.readingMarks,
  });
  recordStageCheckpointExport(journey, 'reading', report);

  const roundTripped = migrateBackupPayload(JSON.parse(JSON.stringify(data)));
  assert.ok(roundTripped.dailyJourney.stageCheckpoints.reading);
  assert.equal(roundTripped.dailyJourney.stageCheckpoints.reading.seq, 1);
  assert.equal(roundTripped.dailyJourney.stageCheckpoints.reading.stage, 'reading');
});
