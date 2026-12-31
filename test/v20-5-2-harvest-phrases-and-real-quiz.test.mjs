import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildHarvestAiGlossPrompt,
  parseHarvestAiGlossResponse,
  buildHarvestUsageQuiz,
  buildHarvestCard
} from '../reading-harvest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.45.0 AI gloss prompt requests 3-4 phrases + 2 traps in English only, and parser keeps backward compatibility', () => {
  const prompt = buildHarvestAiGlossPrompt('dispatch', 'Before signing the dispatch sheet, Marco knelt beside the crate.');
  assert.match(prompt, /PHRASES:/);
  assert.match(prompt, /TRAP1:/);
  assert.match(prompt, /TRAP2:/);

  const parsed = parseHarvestAiGlossResponse([
    'EN: A document listing goods sent out for delivery.',
    'PHRASES: sign the dispatch sheet | dispatch an urgent shipment | prompt dispatch | with utmost dispatch',
    'TRAP1: dispatch a heavy headache',
    'TRAP2: eat the dispatch sheet'
  ].join('\n'));
  assert.equal(parsed.en, 'A document listing goods sent out for delivery.');
  assert.equal(parsed.phrases.length, 4);
  assert.equal(parsed.chunk, 'sign the dispatch sheet');
  assert.deepEqual(parsed.traps, ['dispatch a heavy headache', 'eat the dispatch sheet']);
});

test('v22.45.0 buildHarvestUsageQuiz builds anti-spoiler collocation test when phrases + traps exist', () => {
  const card = buildHarvestCard({
    id: 'm1',
    wordText: 'dispatch',
    originalSentence: 'Before signing the dispatch sheet, Marco knelt beside the crate.',
    savedGloss: {
      en: 'A document listing goods sent out for delivery.',
      phrases: ['sign the dispatch sheet', 'dispatch an urgent shipment', 'prompt dispatch'],
      traps: ['dispatch a heavy headache', 'dispatch the gravity']
    }
  });
  const quiz = buildHarvestUsageQuiz(card, {});
  assert.equal(quiz.mode, 'collocation');
  assert.equal(quiz.correctText, 'dispatch an urgent shipment');
  assert.equal(quiz.options.length, 3);
  assert.equal(quiz.options.filter(o => o.correct).length, 1);
});

test('v22.45.0 buildHarvestUsageQuiz falls back to offline contextual paraphrase test (never blanks out target word)', () => {
  const card = buildHarvestCard({
    id: 'm2',
    wordText: 'glowed',
    originalSentence: 'Normally the dial glowed steady green.',
    savedGloss: { en: 'Emitted a steady light without flame' }
  });
  const quiz = buildHarvestUsageQuiz(card, {
    vocabPractice: [
      { target: 'discrepancy', targetSense: 'An unexpected difference between two figures' },
      { target: 'gauge', targetSense: 'An instrument that measures amount or pressure' }
    ]
  });
  assert.equal(quiz.mode, 'paraphrase');
  assert.equal(quiz.correctText, 'Emitted a steady light without flame');
  assert.equal(quiz.options.length, 3);
  assert.equal(quiz.options.filter(o => o.correct).length, 1);
});

test('v22.45.0 app.js renders clickable multi-phrase chips and wires buildHarvestUsageQuiz with 22.45.0 cache', () => {
  assert.match(appJs, /COMMON PHRASES \(tap to hear/);
  assert.match(appJs, /buildHarvestUsageQuiz\(card/);
  assert.match(appJs, /Expand 3–4 Natural Collocations/);
  assert.match(swJs, /22\.45\.0/);
});
