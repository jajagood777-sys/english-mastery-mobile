import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION, compactStateForStorage } from '../core.mjs';

test('v22.42.0: compactStateForStorage deep 3-tier compaction shrinks bloated vocabularyAttempts, readings, speeches, and audit logs while preserving active pack, FSRS state, items & unsubmitted reports', () => {
  assert.equal(APP_VERSION, '22.42.0');

  const activePackId = 'pack-2026-12-18';
  const oldVocabAttempts = Array.from({ length: 1200 }, (_, i) => ({
    id: `va-old-${i}`,
    taskId: `t-old-${i}`,
    packId: `pack-old-${i % 20}`,
    target: `word${i}`,
    selectedOptionId: 'A',
    correct: true,
    skipped: false,
    at: '2026-12-01T10:00:00.000Z',
    firstCheck: { correctText: 'A. long verbose text '.repeat(20) }
  }));
  const activeVocabAttempts = Array.from({ length: 64 }, (_, i) => ({
    id: `va-cur-${i}`,
    taskId: `t-cur-${i}`,
    packId: activePackId,
    target: i === 63 ? 'irrigate' : `curWord${i}`,
    selectedOptionId: 'A',
    correct: true,
    skipped: false,
    at: '2026-12-19T10:00:00.000Z',
    firstCheck: { correctText: 'A. supply water to dry farm land' }
  }));
  const readings = Array.from({ length: 24 }, (_, i) => ({
    id: i === 23 ? 'reading-active-1' : `reading-old-${i}`,
    packId: i === 23 ? activePackId : `pack-old-${i}`,
    title: `Story ${i}`,
    body: 'Long story paragraph text. '.repeat(250)
  }));
  const speeches = Array.from({ length: 20 }, (_, i) => ({
    id: i === 19 ? 'speech-active-1' : `speech-old-${i}`,
    packId: i === 19 ? activePackId : `pack-old-${i}`,
    title: `Speech ${i}`,
    text: 'Long speech script text. '.repeat(150)
  }));
  const state = {
    dailyPack: {
      packId: activePackId,
      readingIds: ['reading-active-1'],
      speechIds: ['speech-active-1'],
      sourcePack: { huge: 'x'.repeat(20000) }
    },
    dailyJourney: {
      id: 'j-1',
      packId: activePackId,
      vocabularyIndex: 63,
      vocabularyAttempts: activeVocabAttempts
    },
    items: [{ id: 'item-irrigate', target: 'irrigate', learningStage: 'learning' }],
    fsrsState: { irrigate: { s: 1.2, d: 8.5, reps: 4, lapses: 3 } },
    streamAQueue: [{ id: 't-cur-63', term: 'irrigate' }],
    vocabularyAttempts: [...oldVocabAttempts, ...activeVocabAttempts],
    attempts: Array.from({ length: 800 }, (_, i) => ({ id: `att-${i}`, rating: 3 })),
    sessions: Array.from({ length: 100 }, (_, i) => ({ id: `sess-${i}` })),
    vocabAuditLog: Array.from({ length: 500 }, (_, i) => ({ at: '2026-12-18T00:00:00Z', idx: i })),
    readings,
    speeches,
    reports: [
      { report_id: 'rep-unsub', sync_status: 'NOT_SUBMITTED', fullPayload: 'keep-me' },
      { report_id: 'rep-old-1', sync_status: 'SUBMITTED', fullPayload: 'drop-me' },
      { report_id: 'rep-latest', sync_status: 'SUBMITTED', fullPayload: 'keep-latest' }
    ]
  };

  const rawBytes = JSON.stringify(state).length;
  const agg = compactStateForStorage(state, { aggressive: true });
  const emg = compactStateForStorage(state, { aggressive: true, emergency: true });
  const aggBytes = JSON.stringify(agg).length;
  const emgBytes = JSON.stringify(emg).length;

  assert.ok(aggBytes < rawBytes * 0.5, `aggressive compaction should cut size significantly (${aggBytes} vs ${rawBytes})`);
  assert.ok(emgBytes < aggBytes, `emergency compaction should shrink further (${emgBytes} vs ${aggBytes})`);

  // Active pack attempts, active readings/speeches, FSRS, items, streamAQueue, and unsubmitted reports survive
  for (const res of [agg, emg]) {
    const activeKept = res.vocabularyAttempts.filter(a => a.packId === activePackId);
    assert.equal(activeKept.length, 64, 'all 64 active-pack vocab attempts must survive compaction');
    assert.ok(res.readings.some(r => r.id === 'reading-active-1'), 'active reading must survive compaction');
    assert.ok(res.speeches.some(s => s.id === 'speech-active-1'), 'active speech must survive compaction');
    assert.deepEqual(res.fsrsState, state.fsrsState, 'fsrsState must never be stripped');
    assert.deepEqual(res.items, state.items, 'items must never be stripped');
    assert.deepEqual(res.streamAQueue, state.streamAQueue, 'streamAQueue must never be stripped');
    const unsub = res.reports.find(r => r.report_id === 'rep-unsub');
    assert.equal(unsub?.fullPayload, 'keep-me', 'NOT_SUBMITTED reports must remain unstripped');
  }
  assert.equal(emg.readings.length, 1, 'emergency compaction keeps only active reading');
  assert.equal(emg.speeches.length, 1, 'emergency compaction keeps only active speech');
  assert.equal(emg.vocabAuditLog.length, 20, 'emergency compaction trims vocabAuditLog to 20');
});

test('v22.42.0: app.js save() runs emergency compaction & clears disposable caches, and recordChoice() saves before auto-pronounce & unlocks on save failure', () => {
  const appJs = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appJs, /localStorage\.removeItem\('yandao_dict_enrich_v21'\)/);
  assert.match(appJs, /compactStateForStorage\(\{\.\.\.data,version:VERSION\},\{aggressive:true,emergency:true\}\)/);
  assert.match(appJs, /if\(!save\(\)\)\{\s*vocabChoiceLocked=false;\s*return;\s*\}/);

  // Ensure save() check appears BEFORE triggerVocabAutoPronounce inside recordChoice
  const rcIdx = appJs.indexOf('const recordChoice=(optionId,skipped=false)=>{');
  assert.ok(rcIdx > 0);
  const rcSlice = appJs.slice(rcIdx, rcIdx + 5500);
  const saveCheckPos = rcSlice.indexOf('if(!save()){');
  const pronPos = rcSlice.indexOf('triggerVocabAutoPronounce(');
  assert.ok(saveCheckPos > 0 && pronPos > 0 && saveCheckPos < pronPos, 'save() must run before triggerVocabAutoPronounce so audio toast never masks save errors');
});
