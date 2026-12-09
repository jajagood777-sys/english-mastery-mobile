import test from 'node:test';
import assert from 'node:assert/strict';
import { migrateBackupPayload } from '../core.mjs';
import { computeStateProgressScore } from '../state-mirror.mjs';

test('v20.8.35 P0 Critical Fix: migrateBackupPayload preserves dailyJourney containing complexLab, readingDoneIds, and spellingAttempts across app restarts', () => {
  const saved = {
    version: 2,
    items: [],
    attempts: [],
    sessions: [],
    dailyJourney: {
      id: 'journey:pack-20261129:1',
      packId: 'pack-20261129',
      steps: ['vocabulary', 'reading', 'spelling', 'sentences', 'listening', 'speech', 'complexLab', 'transfer'],
      index: 2,
      completed: [
        { stage: 'vocabulary', status: 'completed', count: 68 },
        { stage: 'reading', status: 'partial', count: 1, partial_count: 1 }
      ],
      readingDoneIds: ['r-01'],
      readingPartialIds: ['r-01'],
      spellingIndex: 3,
      spellingAttempts: [
        { id: 'sp-1', taskId: 't1', target: 'insulated', firstAnswer: 'insulated', firstCheck: { status: 'exact' } },
        { id: 'sp-2', taskId: 't2', target: 'wrench', firstAnswer: 'wrench', firstCheck: { status: 'exact' } },
        { id: 'sp-3', taskId: 't3', target: 'acquisition', firstAnswer: 'aquisition', firstCheck: { status: 'wrong' } }
      ],
      dismissedStageGates: ['journey:pack-20261129:1:sentences->listening']
    },
    complexLabProgress: { doneIds: ['drill-1'], todayDate: '2026-11-29', todayCount: 1, entries: [] },
    companionState: {
      activeModuleId: 'phonics-d01',
      progress: {
        'phonics-d01': { doneIds: ['s-a', 'w-sat'], recordingIds: ['rec-1'] }
      }
    }
  };

  const restored = migrateBackupPayload(saved);
  assert.ok(restored.dailyJourney, 'dailyJourney MUST NOT be wiped to null when steps contains complexLab');
  assert.equal(restored.dailyJourney.index, 2);
  assert.deepEqual(restored.dailyJourney.readingDoneIds, ['r-01']);
  assert.equal(restored.dailyJourney.spellingIndex, 3);
  assert.equal(restored.dailyJourney.spellingAttempts.length, 3);
  assert.deepEqual(restored.dailyJourney.dismissedStageGates, ['journey:pack-20261129:1:sentences->listening']);
  assert.deepEqual(restored.complexLabProgress.doneIds, ['drill-1']);
  assert.deepEqual(restored.companionState.progress['phonics-d01'].recordingIds, ['rec-1']);
  assert.ok(computeStateProgressScore(restored) > 0);
});
