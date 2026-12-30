import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION, recordsFromLearningPack, buildBattleReport, buildStreamAMultiStageLadder, battleReportMarkdown } from '../core.mjs';
import {
  deterministicShuffleChunks,
  normalizeChunkContextTask,
  gradeChunkBuilderAttempt,
  gradeMicroContextAttempt,
  summarizeChunkContextAttempts,
} from '../p2-chunk-context-arena.mjs';

test('v22.33.0 version parity across core.mjs, package.json, sw.js, app.js, and styles.css', () => {
  assert.equal(APP_VERSION, '22.33.0');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.version, '22.33.0');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /english-cultivation-static-v22\.33\.0/);
  assert.match(sw, /p2-chunk-context-arena\.mjs/);
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /renderChunkContextArena/);
  assert.match(app, /chunkContextAttempts/);
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.cc-arena-card/);
  assert.match(css, /\.cc-blank-pill/);
});

test('v22.33.0 Mode A (chunk_builder) deterministic shuffle & grading', () => {
  const task = normalizeChunkContextTask({
    id: 'CC-A1',
    mode: 'chunk_builder',
    knowledge_track: 'grammar',
    atomic_code: 'G007',
    chunks: ['Not only did', 'reviewing mistakes', 'save time,', 'but it also', 'built confidence.'],
    target_sentence: 'Not only did reviewing mistakes save time, but it also built confidence.',
    fix_cue: 'Use auxiliary inversion after sentence-initial Not only.',
  }, 0);
  assert.equal(task.mode, 'chunk_builder');
  const shuffled = deterministicShuffleChunks(task.chunks, 'seed-1');
  assert.equal(shuffled.length, 5);
  assert.equal(shuffled.every((x, i) => x.origIndex === i), false);

  const passRes = gradeChunkBuilderAttempt(task, task.chunks);
  assert.equal(passRes.isCorrect, true);
  assert.equal(passRes.missedCodes.length, 0);

  const failRes = gradeChunkBuilderAttempt(task, ['Not only', 'reviewing mistakes', 'did save time,', 'but it also', 'built confidence.']);
  assert.equal(failRes.isCorrect, false);
  assert.deepEqual(failRes.missedCodes, ['G007']);
});

test('v22.33.0 Mode B (micro_context) multi-blank normalization & grading', () => {
  const task = normalizeChunkContextTask({
    id: 'CC-B1',
    mode: 'micro_context',
    knowledge_track: 'collocation',
    atomic_code: 'C012',
    scene_label: 'Daily Coaching',
    passage_en: 'Instead of trying to ___1___ yesterday\'s mistake, write one fix and ___2___ forward.',
    blanks: [
      { id: 'b1', answer: 'dwell on', options: ['dwell on', 'dwell about', 'dwell into', 'dwell with'], atomic_code: 'C012', fix_cue: 'Always dwell on + past mistake.' },
      { id: 'b2', answer: 'move', options: ['move', 'walk', 'lift', 'turn'], atomic_code: 'C019' },
    ],
  }, 1);
  assert.equal(task.mode, 'micro_context');
  assert.equal(task.fullTextEn, "Instead of trying to dwell on yesterday's mistake, write one fix and move forward.");

  const partial = gradeMicroContextAttempt(task, { b1: 'dwell about', b2: 'move' });
  assert.equal(partial.isCorrect, false);
  assert.equal(partial.status, 'partial');
  assert.equal(partial.correctBlanks, 1);
  assert.deepEqual(partial.missedCodes, ['C012']);

  const full = gradeMicroContextAttempt(task, { b1: 'dwell on', b2: 'move' });
  assert.equal(full.isCorrect, true);
  assert.equal(full.missedCodes.length, 0);
});

test('v22.33.0 recordsFromLearningPack accepts chunk_context_tasks even with readings: [] and wires Battle Report + Stream A Ladder', () => {
  const parsed = recordsFromLearningPack({
    schema_version: '2.0',
    pack_id: 'TEST-V2210-CC',
    title: 'Test Stage 3 A+B Pack',
    readings: [],
    chunk_context_tasks: [
      {
        id: 'CC-1',
        mode: 'chunk_builder',
        knowledge_track: 'grammar',
        atomic_code: 'G007',
        chunks: ['Even though', 'it rained,', 'we walked.'],
        target_sentence: 'Even though it rained, we walked.',
      },
      {
        id: 'CC-2',
        mode: 'micro_context',
        knowledge_track: 'collocation',
        atomic_code: 'C012',
        passage_en: 'Do not ___1___ minor errors.',
        blanks: [{ id: 'b1', answer: 'dwell on', options: ['dwell on', 'dwell about'] }],
      },
    ],
  });
  assert.equal(parsed.chunkContextTasks.length, 2);
  assert.equal(parsed.pack.chunkContextTasks.length, 2);

  const attempts = [
    { taskId: 'CC-1', mode: 'chunk_builder', knowledgeTrack: 'grammar', atomicCode: 'G007', isCorrect: true, missedCodes: [] },
    { taskId: 'CC-2', mode: 'micro_context', knowledgeTrack: 'collocation', atomicCode: 'C012', isCorrect: false, missedCodes: ['C012'] },
  ];
  const summary = summarizeChunkContextAttempts(attempts);
  assert.equal(summary.total, 2);
  assert.equal(summary.accuracy_pct, 50);
  assert.deepEqual(summary.missed_atomic_codes, ['C012']);

  const ladder = buildStreamAMultiStageLadder({ chunkContextAttempts: attempts });
  assert.equal(ladder.total_tracked, 2);
  const g007 = ladder.items.find(x => x.atomic_code === 'G007');
  const c012 = ladder.items.find(x => x.atomic_code === 'C012');
  assert.equal(g007.highest_stage, 'stage_3_chunk_context');
  assert.equal(g007.recommended_next_stage, 'stage_5_listening');
  assert.equal(c012.status, 'needs_retry');

  const report = buildBattleReport({
    session: { id: 's1', startedAt: '2026-12-26T10:00:00Z', endedAt: '2026-12-26T10:05:00Z', activeMs: 300000, mode: 'daily_journey' },
    attempts: [],
    chunkContextAttempts: attempts,
  });
  assert.equal(report.chunk_context_evidence.summary.total, 2);
  const md = battleReportMarkdown(report);
  assert.equal(md.includes('## Chunk & Context Arena (Stage 3 A+B)'), true);
  assert.equal(md.includes('Accuracy: 50%'), true);
});
