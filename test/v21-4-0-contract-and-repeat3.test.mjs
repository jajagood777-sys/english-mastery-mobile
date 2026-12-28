import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION, normalizeSpellingTask, recordsFromLearningPack, buildBattleReport, mergeTransferAttempts } from '../core.mjs';
import { englishSpellingCue } from '../english-first.mjs';
import { normalizeVocabularyPractice } from '../vocab.mjs';
import { computeAtomicNextDueBjt } from '../p1-atomic-kvn-and-sleeptimer.mjs';
import { clampShadowRepCount } from '../pipeline-mastery.mjs';

test('v22.11.1: spelling_forge falls back to example_en and preserves atomic metadata', () => {
  assert.equal(APP_VERSION, '22.11.1');
  const raw = {
    id: 'sp-amber-1',
    target: 'amber',
    prompt_mode: 'sentence_cloze',
    cue_en: 'yellow-brown warning light color',
    example_en: 'An amber light flashed on the control panel.',
    atomic_code: 'FW0888',
    receptive_only_productive_gap: true
  };
  const task = normalizeSpellingTask(raw, 0, 'PACK-TEST-2140');
  assert.ok(task);
  assert.equal(task.example, 'An amber light flashed on the control panel.');
  assert.equal(task.atomic_code, 'FW0888');
  assert.equal(task.receptive_only_productive_gap, true);

  const cue = englishSpellingCue({ ...raw, promptMode: 'sentence_cloze' });
  assert.equal(cue.hasEnglishClue, true);
  assert.equal(cue.prompt, 'An _____ light flashed on the control panel.');
});

test('v22.11.1: atomic_code and receptive_only_productive_gap round-trip through pack, vocab, and battle report', () => {
  const packJson = JSON.stringify({
    pack_id: 'PACK-ATOMIC-2140',
    title: 'Atomic Pass-Through Test',
    items: [
      {
        id: 'w-1',
        type: 'word',
        target: 'mitigate',
        example_en: 'Policies can mitigate flood risks.',
        atomic_code: 'FW0123',
        receptive_only_productive_gap: true
      }
    ],
    spelling_forge: [
      {
        id: 'sp-1',
        target: 'mitigate',
        prompt_mode: 'sentence_cloze',
        example_en: 'Policies can mitigate flood risks.',
        atomic_code: 'FW0123'
      }
    ],
    vocabulary_practice: [
      {
        id: 'vp-1',
        source_item_id: 'w-1',
        type: 'contextual_cloze',
        target: 'mitigate',
        prompt: 'Policies can _____ flood risks.',
        options: [
          { id: 'a', text: 'mitigate' },
          { id: 'b', text: 'aggravate' }
        ],
        correct_option_ids: ['a'],
        explanation_en: 'Correct: mitigate means to make less severe.',
        atomic_code: 'FW0123',
        receptive_only_productive_gap: true
      }
    ]
  });

  const parsed = recordsFromLearningPack(JSON.parse(packJson), { source: 'test' });
  assert.equal(parsed.items[0].atomic_code, 'FW0123');
  assert.equal(parsed.items[0].receptive_only_productive_gap, true);
  assert.equal(parsed.pack.spellingTasks.length, 1);
  assert.equal(parsed.pack.spellingTasks[0].example, 'Policies can mitigate flood risks.');

  const { tasks } = normalizeVocabularyPractice(parsed.pack.vocabularyPractice, [], 'PACK-ATOMIC-2140');
  assert.equal(tasks[0].atomic_code, 'FW0123');
  assert.equal(tasks[0].receptive_only_productive_gap, true);

  const report = buildBattleReport({
    session: { id: 'sess-2140', startedAt: '2026-12-15T02:30:00+08:00' },
    items: parsed.items,
    attempts: [
      {
        id: 'att-1',
        sessionId: 'sess-2140',
        itemId: parsed.items[0].id,
        kind: 'word',
        status: 'K',
        answer: 'mitigate',
        at: '2026-12-15T02:30:00+08:00'
      }
    ]
  });
  assert.equal(report.app_version, '22.11.1');
  assert.equal(report.attempts[0].atomic_code, 'FW0123');
  assert.equal(report.attempts[0].receptive_only_productive_gap, true);

  const merged = mergeTransferAttempts(
    [{ id: 't-1', prompt: 'Use mitigate', firstAnswer: 'try', atomic_code: 'FW0123' }],
    [{ id: 't-1', prompt: 'Use mitigate', firstAnswer: 'try', receptive_only_productive_gap: true }]
  );
  assert.equal(merged[0].atomic_code, 'FW0123');
  assert.equal(merged[0].receptive_only_productive_gap, true);

  const due = computeAtomicNextDueBjt({
    grade: 'K',
    currentStreak: 4,
    todayBjt: '2026-12-15',
    receptiveOnly: true
  });
  assert.equal(due.grade, '✓(0)');
  assert.equal(due.nextStreak, 0);
});

test('v22.11.1: x3 shadow repetition state machine & MediaSession seekto wiring', () => {
  const s0 = clampShadowRepCount(0);
  const s3 = clampShadowRepCount(3);
  const sOver = clampShadowRepCount(9);
  assert.equal(s0.count, 0);
  assert.equal(s3.inSweetSpot, true);
  assert.equal(sOver.count, 6);

  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appSrc, /setActionHandler\("seekto"/);
  assert.match(appSrc, /function toggleRadioRepeat3\(/);
  assert.match(appSrc, /function clearRadioRepeat3\(/);
  assert.match(appSrc, /yd-repeat3-capsule/);
});
