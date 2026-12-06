import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCdtlCard, extractExampleFromExplanation } from '../cdtl.mjs';

test('v20.8.22: extractExampleFromExplanation parses Correct:... Original example:... format', () => {
  const res = extractExampleFromExplanation(
    'Correct: amber (yellow-brown warning light color). Original example: An amber light flashed on the control panel.'
  );
  assert.equal(res.example, 'An amber light flashed on the control panel.');
});

test('v20.8.22: buildCdtlCard resolves example_en and target_sense from originalWordArchive', () => {
  const task = {
    id: '20261130-VP001',
    sourceItemId: 'arch:amber',
    target: 'amber',
    targetSense: 'yellow-brown warning light color',
    options: [
      { id: 'a', text: 'puddle' },
      { id: 'b', text: 'amber' }
    ],
    correctOptionIds: ['b'],
    explanationEn: 'Correct: amber (yellow-brown warning light color). Original example: An amber light flashed on the control panel.'
  };
  const archive = [
    { id: 'arch:amber', target: 'amber', target_sense: 'yellow-brown warning light color', example_en: 'An amber light flashed on the control panel.' },
    { id: 'arch:puddle', target: 'puddle', target_sense: 'small pool of water on the ground', example_en: 'Rainwater formed a puddle near the door.' }
  ];
  const cardCorrect = buildCdtlCard(task, 'b', archive);
  assert.equal(cardCorrect.correct.exampleEn, 'An amber light flashed on the control panel.');
  const cardWrong = buildCdtlCard(task, 'a', archive);
  assert.equal(cardWrong.chosenDistractor.exampleEn, 'Rainwater formed a puddle near the door.');
  assert.equal(cardWrong.chosenDistractor.senseEn, 'small pool of water on the ground');
});
