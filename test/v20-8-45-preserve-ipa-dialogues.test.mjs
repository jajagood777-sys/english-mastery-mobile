import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVocabularyPractice } from '../vocab.mjs';
import { extractTaskIpa, buildWakeupDialogueTurns } from '../p1-wakeup-dialogue-stage.mjs';

test('v20.8.51: normalizeVocabularyPractice preserves ipa, wakeup_dialogues, and second_example', () => {
  const { tasks, errors } = normalizeVocabularyPractice([
    {
      id: 'T-VP001',
      source_item_id: 'arch:pristine',
      type: 'contextual_cloze',
      target: 'pristine',
      ipa: '/ˈprɪs.tiːn/',
      target_sense: 'clean, fresh, and completely untouched',
      second_example: 'She kept her notebook in pristine condition.',
      prompt: 'Choose the word.\nSentence: Snow left the yard ______.',
      options: [
        { id: 'A', text: 'pristine', gloss: 'clean' },
        { id: 'B', text: 'noisy', gloss: 'loud' },
      ],
      correct_option_ids: ['A'],
      explanation_en: 'pristine means clean and untouched.',
      wakeup_dialogues: [
        { title: 'Dialogue 1', lines: [{ speaker: '👨 男', gender: 'male', text: 'Line 1' }, { speaker: '👩 女', gender: 'female', text: 'Line 2' }] },
        { title: 'Dialogue 2', lines: [{ speaker: '👩 女', gender: 'female', text: 'Line 3' }, { speaker: '👨 男', gender: 'male', text: 'Line 4' }] },
      ],
    },
  ], [{ id: 'arch:pristine', target: 'pristine', example_en: 'Snow left the yard pristine.' }], 'PACK-1');

  assert.equal(errors.length, 0);
  assert.equal(tasks.length, 1);
  assert.equal(extractTaskIpa(tasks[0]), '/ˈprɪs.tiːn/');
  assert.equal(tasks[0].secondExample, 'She kept her notebook in pristine condition.');
  const dlgs = buildWakeupDialogueTurns(tasks[0]);
  assert.equal(dlgs.length, 2);
  assert.equal(dlgs[0].lines[0].text, 'Line 1');
  assert.equal(dlgs[1].lines[1].text, 'Line 4');
});
