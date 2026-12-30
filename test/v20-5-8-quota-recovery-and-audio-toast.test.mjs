import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slimPackHistoryEntry, compactStateForStorage } from '../core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.31.0 P0: compactStateForStorage shrinks bloated packHistory & reports while preserving dailyPack, fsrsState, companionState & dailyJourney', () => {
  const bigVocab = Array.from({ length: 236 }, (_, i) => ({
    id: `vp-${i}`, target: `word_${i}`, prompt: 'A very long contextual cloze prompt with clues and options '.repeat(5),
    options: [{ id: 'a', text: 'x', gloss: 'definition' }, { id: 'b', text: 'y', gloss: 'definition' }]
  }));
  const bloatedHistory = Array.from({ length: 18 }, (_, i) => ({
    packId: `pack-${i}`, title: `Day ${i}`, vocabularyPractice: bigVocab, originalWordArchive: bigVocab,
    transferTasks: [{ id: `t-${i}`, prompt: 'Speak about your routine.', referenceAnswer: 'Model answer.' }]
  }));
  const bloatedReports = Array.from({ length: 20 }, (_, i) => ({
    report_id: `rep-${i}`, session_id: `s-${i}`, created_at: '2026-11-30T00:00:00Z',
    active_seconds: 1200, attempts: bigVocab, vocabulary_practice_evidence: { attempts: bigVocab }
  }));
  const state = {
    dailyPack: { packId: 'pack-latest', title: 'Latest 236', vocabularyPractice: bigVocab, sourcePack: { huge: 'x'.repeat(200000) } },
    packHistory: bloatedHistory,
    reports: bloatedReports,
    fsrsState: { excessive: { stability: 4.2 } },
    masteredVocabWords: ['amber'],
    companionState: { activeModuleId: 'phonics-d01', progress: { 'phonics-d01': { doneIds: ['a'] } } },
    dailyJourney: { packId: 'pack-latest', steps: ['vocabulary', 'reading'], index: 0 }
  };
  const beforeBytes = JSON.stringify(state).length;
  const compacted = compactStateForStorage(state);
  const afterBytes = JSON.stringify(compacted).length;
  assert.ok(beforeBytes > 2_000_000, `Expected bloated state >2MB, got ${beforeBytes}`);
  assert.ok(afterBytes < 400_000, `Expected compacted state <400KB, got ${afterBytes}`);
  assert.equal(compacted.dailyPack.vocabularyPractice.length, 236);
  assert.equal(compacted.dailyPack.sourcePack, null);
  assert.equal(compacted.packHistory.length, 10);
  assert.equal(compacted.packHistory[0].vocabularyPractice, undefined);
  assert.deepEqual(compacted.fsrsState, state.fsrsState);
  assert.deepEqual(compacted.masteredVocabWords, state.masteredVocabWords);
  assert.deepEqual(compacted.companionState, state.companionState);
  assert.deepEqual(compacted.dailyJourney, state.dailyJourney);
});

test('v22.31.0 P0: app.js wires automatic QuotaExceededError compaction in save(), counts skipped clips as ready in toast, and styles.css fixes multi-line notice radius', () => {
  assert.match(appJs, /compactStateForStorage\(\{\.\.\.data,version:VERSION\},\{aggressive:false\}\)/);
  assert.match(appJs, /\$\{\(audioSummary\.imported\|\|0\)\+\(audioSummary\.skipped\|\|0\)\}\/\$\{audioSummary\.total\} natural voice clips ready/);
  assert.match(stylesCss, /\.notice\s*\{[\s\S]*?border-radius:\s*18px;/);
});
