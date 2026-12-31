import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeVocabularyPractice } from '../vocab.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('v22.42.0: normalizeVocabularyPractice preserves batchGroup, priorityTier, and lapses cleanly', () => {
  const res = normalizeVocabularyPractice([
    {
      id: 'vp-1',
      source_item_id: 'arch:besieged',
      target: 'besieged',
      target_sense: 'surrounded closely',
      prompt: 'Choose the word.\nSentence: ____ by cold eyes.\nMeaning: surrounded closely',
      question_type: 'contextual_cloze',
      options: [
        { id: 'a', text: 'besieged', gloss: 'surrounded closely' },
        { id: 'b', text: 'sedate', gloss: 'calm and quiet' },
        { id: 'c', text: 'pristine', gloss: 'clean and untouched' },
        { id: 'd', text: 'uproar', gloss: 'loud crowd noise' }
      ],
      correct_option_ids: ['a'],
      explanation_en: 'Correct: besieged.',
      batch_group: '18词历史唤醒',
      priority_tier: 'T2',
      lapses: 3
    }
  ], [
    { id: 'arch:besieged', target: 'besieged', target_sense: 'surrounded closely', example_en: 'Feeling besieged by cold eyes, he looked around.' }
  ]);
  assert.equal(res.errors.length, 0);
  assert.equal(res.tasks[0].batchGroup, '18词历史唤醒');
  assert.equal(res.tasks[0].priorityTier, 'T2');
  assert.equal(res.tasks[0].lapses, 3);
});

test('v22.42.0: app.js renders visible batchGroup chip and supports 4-part Chinese batchGroup triage including 18词唤醒', () => {
  assert.match(appJs, /task\.batchGroup\?el\('span',`🏷️ \$\{task\.batchGroup\}`,'chip'\)/);
  assert.match(appJs, /const isCoreTriageTask =/);
  assert.match(appJs, /const isLeechTriageTask =/);
  assert.match(appJs, /const isWakeupTriageTask =/);
  assert.match(appJs, /🔔 18-Word Wakeup/);
});
