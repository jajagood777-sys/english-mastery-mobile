import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWakeupDialogueTurns } from '../p1-wakeup-dialogue-stage.mjs';

test('v22.38.0: buildWakeupDialogueTurns supports flat [{speaker,text}] wakeup_dialogues', () => {
  const turns = buildWakeupDialogueTurns({
    target: 'strangle',
    wakeup_dialogues: [
      { speaker: 'M', text: 'Why did the family bookshop close?' },
      { speaker: 'F', text: 'Heavy debt started to strangle their cash flow.' },
    ],
    second_example: 'Too many strict rules can strangle creativity.',
  });
  assert.equal(turns.length, 2);
  assert.equal(turns[0].lines.length, 2);
  assert.match(turns[0].lines[1].text, /strangle their cash flow/);
  assert.match(turns[1].lines[1].text, /strangle creativity/);
});

test('v22.38.0: buildWakeupDialogueTurns extracts real example from explanation_en and filters placeholder second_example', () => {
  const turns = buildWakeupDialogueTurns({
    target: 'stranded',
    archived_example: '',
    explanation_en: 'Source meaning: Left without means to move. Original example: Heavy snow left dozens of passengers stranded at the rural station.',
    second_example: "In everyday conversation, using 'stranded' accurately makes your point much clearer.",
  });
  assert.equal(turns.length, 2);
  assert.match(turns[0].lines[0].text, /Heavy snow left dozens of passengers stranded/);
  assert.doesNotMatch(turns[0].lines[0].text, /We ran into the word/);
  assert.doesNotMatch(turns[1].lines[1].text, /makes your point much clearer/);
});
