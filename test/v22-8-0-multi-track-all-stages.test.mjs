import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  APP_VERSION,
  normalizeSpellingTask,
  createSpellingFirstAttempt,
  buildSpellingSummary,
  normalizeListeningDiagnostics,
  normalizeSpeechEntries,
  buildStreamAMultiStageLadder,
  buildBattleReport,
  buildCentralLearningFeedback
} from '../core.mjs';

test('v22.31.0 version parity across package.json, sw.js, and core.mjs', () => {
  assert.equal(APP_VERSION, '22.31.0');
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  assert.equal(pkg.version, '22.31.0');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(sw, /22\.31\.0/);
});

test('v22.31.0 Stage 2 Spelling preserves knowledgeTrack, atomic_code, sideBySideSurgery and summarizes byTrack', () => {
  const task = normalizeSpellingTask({
    id: 'sp-g1',
    target: 'depend on',
    prompt_mode: 'sentence_cloze',
    cue_en: 'Fix the preposition after depend',
    example: 'You can ___ your teammates.',
    knowledge_track: 'collocation',
    atomic_code: 'C042',
    side_by_side_surgery: {
      original: 'depend of teammates',
      upgraded: 'depend on teammates',
      fix_cue: 'always pair depend with on'
    }
  }, 0, 'pack-1');
  assert.equal(task.knowledgeTrack, 'collocation');
  assert.equal(task.atomic_code, 'C042');
  assert.equal(task.sideBySideSurgery.upgraded, 'depend on teammates');

  const att = createSpellingFirstAttempt(task, 'depend of', { packId: 'pack-1', sessionId: 's-1' });
  assert.equal(att.knowledgeTrack, 'collocation');
  assert.equal(att.atomic_code, 'C042');

  const sum = buildSpellingSummary([att]);
  assert.equal(sum.byTrack.collocation.firstIncorrect, 1);
  assert.equal(sum.nonVocabMissedCodes.length, 1);
  assert.equal(sum.nonVocabMissedCodes[0].atomic_code, 'C042');
});

test('v22.31.0 Stage 5/6 normalizers preserve knowledgeTrack and atomicCode without breaking legacy packs', () => {
  const ld = normalizeListeningDiagnostics([{
    id: 'ld-1',
    prompt: 'Hear weak form of to',
    knowledge_track: 'phonics',
    atomic_code: 'P009',
    fix_cue: 'reduce to /tə/'
  }], 'pack-1');
  assert.equal(ld[0].knowledgeTrack, 'phonics');
  assert.equal(ld[0].atomicCode, 'P009');

  const sp = normalizeSpeechEntries([{
    id: 'sp-1',
    title: 'Vlog Surgery',
    script_en: 'This is a long enough English speech transcript for testing the normalizer properly today.',
    knowledge_track: 'speaking',
    atomic_code: 'VLOG_07'
  }], 'pack-1');
  assert.equal(sp.speeches[0].knowledgeTrack, 'speaking');
  assert.equal(sp.speeches[0].atomicCode, 'VLOG_07');
});

test('v22.31.0 buildStreamAMultiStageLadder advances passed items and routes misses back across stages', () => {
  const ladder = buildStreamAMultiStageLadder({
    vocabularyAttempts: [
      { knowledgeTrack: 'grammar', atomic_code: 'G014', correct: true, target: 'subject-verb' },
      { knowledgeTrack: 'writing', atomic_code: 'W022', correct: false, target: 'comma splice' }
    ],
    spellingAttempts: [
      { knowledgeTrack: 'collocation', atomic_code: 'C042', target: 'depend on', firstCheck: { status: 'correct' } }
    ],
    listeningDiagnostics: [
      { knowledgeTrack: 'phonics', atomicCode: 'P009', missedBlanks: ['to'] }
    ]
  });
  assert.equal(ladder.total_tracked, 4);
  assert.equal(ladder.passed_count, 2);
  assert.equal(ladder.retry_count, 2);

  const g = ladder.items.find(x => x.atomic_code === 'G014');
  assert.equal(g.recommended_next_stage, 'stage_2_forge');
  const w = ladder.items.find(x => x.atomic_code === 'W022');
  assert.equal(w.recommended_next_stage, 'stage_1_drill');
  const c = ladder.items.find(x => x.atomic_code === 'C042');
  assert.equal(c.recommended_next_stage, 'stage_3_chunk_context');
  const p = ladder.items.find(x => x.atomic_code === 'P009');
  assert.equal(p.recommended_next_stage, 'stage_5_listening');

  const cf = buildCentralLearningFeedback({
    report: {
      report_id: 'r-228',
      stream_a_multi_stage_summary: ladder,
      spelling_evidence: { summary: { nonVocabMissedCodes: [{ atomic_code: 'C042', knowledge_track: 'collocation', target: 'depend on', route_to_stream_a: true }] } }
    }
  });
  assert.equal(cf.stream_a_multi_stage_summary.total_tracked, 4);
  assert.equal(cf.spelling_knowledge_misses[0].atomic_code, 'C042');
});
