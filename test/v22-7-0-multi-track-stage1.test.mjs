import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KNOWLEDGE_TRACKS,
  KNOWLEDGE_TRACK_META,
  VOCAB_QUESTION_TYPES,
  VOCAB_TYPE_LABELS,
  HIDE_TARGET_HEADER_TYPES,
  inferKnowledgeTrack,
  validateVocabularyTask,
  normalizeVocabularyPractice,
  checkVocabularyTaskLeak,
  summarizeVocabularyPractice
} from '../vocab.mjs';
import { APP_VERSION, buildCentralLearningFeedback } from '../core.mjs';

test('v22.45.0 exports 6 multi-track knowledge tracks and 6 new Stream A touch types', () => {
  assert.equal(APP_VERSION, '22.45.0');
  assert.deepEqual([...KNOWLEDGE_TRACKS], ['vocab', 'grammar', 'collocation', 'phonics', 'speaking', 'writing']);
  for (const track of KNOWLEDGE_TRACKS) {
    assert.ok(KNOWLEDGE_TRACK_META[track]?.label);
  }
  const newTypes = [
    'grammar_spot_fix',
    'clause_word_order',
    'article_quantifier_lock',
    'phonics_sound_check',
    'speaking_surgery_choice',
    'writing_red_light_fix'
  ];
  for (const t of newTypes) {
    assert.ok(VOCAB_QUESTION_TYPES.includes(t), `Missing type ${t}`);
    assert.ok(VOCAB_TYPE_LABELS[t], `Missing label for ${t}`);
    assert.ok(HIDE_TARGET_HEADER_TYPES.includes(t), `Missing header-hide lock for ${t}`);
  }
});

test('v22.45.0 validates non-vocab Stream A cards, preserves sideBySideSurgery, and avoids false leak positives', () => {
  const raw = {
    id: 'sa_vlog_02',
    atomic_code: 'VLOG_02',
    type: 'grammar_spot_fix',
    knowledge_track: 'grammar',
    target: 'things have changed',
    prompt: 'Fix the plural subject-verb slip: Well, things ______ changed so much.',
    options: [
      { id: 'A', text: 'has' },
      { id: 'B', text: 'have' },
      { id: 'C', text: 'is' },
      { id: 'D', text: 'was' }
    ],
    correct_option_ids: ['B'],
    explanation_en: 'Plural subject "things" always pairs with plural "have".',
    side_by_side_surgery: {
      original: 'Well, things has changed so much.',
      upgraded: 'Well, things have changed so much.',
      fixCue: 'Plural noun ending in -s always takes plural have / are.'
    }
  };
  const checked = validateVocabularyTask(raw, 0);
  assert.equal(checked.valid, true, JSON.stringify(checked.errors));
  assert.equal(checked.task.knowledgeTrack, 'grammar');
  assert.equal(checked.task.atomic_code, 'VLOG_02');
  assert.equal(checked.task.sideBySideSurgery.original, 'Well, things has changed so much.');
  assert.equal(checked.task.sideBySideSurgery.upgraded, 'Well, things have changed so much.');
  assert.equal(checked.task.fixCue, 'Plural noun ending in -s always takes plural have / are.');

  const leak = checkVocabularyTaskLeak(checked.task);
  assert.equal(leak.hasLeak, false);
  assert.equal(leak.shouldHideHeader, true);
});

test('v22.45.0 infers knowledgeTrack from atomic_code or type and summarizes byTrack + nonVocabMissedCodes in Battle Report', () => {
  const { tasks, errors } = normalizeVocabularyPractice([
    {
      id: 'v1',
      type: 'contextual_cloze',
      target: 'yield',
      prompt: 'Sentence: The fields did not ______ enough wheat.',
      options: [{ id: 'A', text: 'yield' }, { id: 'B', text: 'revert' }],
      correct_option_ids: ['A'],
      explanation_en: 'Yield means produce crops or results.'
    },
    {
      id: 'g1',
      atomic_code: 'VLOG_07',
      type: 'article_quantifier_lock',
      target: 'catch the flu',
      prompt: 'Choose the fixed article: I caught ______ flu.',
      options: [{ id: 'A', text: 'a' }, { id: 'B', text: 'the' }],
      correct_option_ids: ['B'],
      explanation_en: 'Always say catch the flu.'
    },
    {
      id: 's1',
      atomic_code: 'VLOG_01',
      type: 'speaking_surgery_choice',
      target: 'crazy how fast the year has flown by',
      prompt: 'Pick the natural spoken line.',
      options: [
        { id: 'A', text: "It's crazy about how the year has elapsed." },
        { id: 'B', text: "It's crazy how fast the year has flown by." }
      ],
      correct_option_ids: ['B'],
      explanation_en: 'Drop about before how and use flown by.'
    }
  ]);
  assert.equal(errors.length, 0);
  assert.equal(tasks[0].knowledgeTrack, 'vocab');
  assert.equal(tasks[1].knowledgeTrack, 'grammar');
  assert.equal(tasks[2].knowledgeTrack, 'speaking');
  assert.equal(inferKnowledgeTrack('', 'contextual_cloze', 'P072-A'), 'phonics');

  const summary = summarizeVocabularyPractice(tasks, [
    { taskId: 'v1', selectedOptionId: 'A', correct: true },
    { taskId: 'g1', selectedOptionId: 'A', selectedText: 'a', correct: false },
    { taskId: 's1', selectedOptionId: 'B', selectedText: "It's crazy how fast the year has flown by.", correct: true }
  ]);
  assert.equal(summary.byTrack.vocab.correctFirst, 1);
  assert.equal(summary.byTrack.grammar.incorrectFirst, 1);
  assert.equal(summary.byTrack.speaking.correctFirst, 1);
  assert.equal(summary.nonVocabMissedCodes.length, 1);
  assert.equal(summary.nonVocabMissedCodes[0].atomic_code, 'VLOG_07');
  assert.equal(summary.nonVocabMissedCodes[0].knowledgeTrack, 'grammar');

  const cf = buildCentralLearningFeedback({
    report: {
      report_id: 'r-test',
      vocabulary_practice_evidence: { summary, interferenceRadar: { totalConfusedPairs: 0, pairs: [] } }
    }
  });
  assert.equal(cf.vocabulary_recognition_evidence.by_track.grammar.incorrectFirst, 1);
  assert.equal(cf.vocabulary_recognition_evidence.stream_a_knowledge_misses.length, 1);
  assert.equal(cf.vocabulary_recognition_evidence.stream_a_knowledge_misses[0].atomic_code, 'VLOG_07');
});
