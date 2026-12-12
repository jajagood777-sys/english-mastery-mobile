import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  scanAcademicRegisterHints,
  computeVocabFirstTryStreak
} from '../p1-writing-reading-polish.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v20.8.49 #063: scanAcademicRegisterHints flags casual contractions/slang and stays quiet on formal prose', () => {
  const casual = scanAcademicRegisterHints("I think kids are gonna learn a lot of stuff because they can't focus.");
  assert.ok(casual.length >= 3);
  const formal = scanAcademicRegisterHints('Regular spaced practice improves long-term lexical retention among young learners.');
  assert.equal(formal.length, 0);
});

test('v20.8.49 #029: computeVocabFirstTryStreak counts trailing consecutive non-rehearsal hits', () => {
  const attempts = [
    { correct: false },
    { correct: true },
    { correct: true, rehearsal: true },
    { correct: true },
    { correct: true }
  ];
  assert.equal(computeVocabFirstTryStreak(attempts), 3);
  assert.equal(computeVocabFirstTryStreak([{ correct: true }, { correct: false }]), 0);
});

test('v20.8.49 static wiring preserves legacy renderSettings regex, sw precache, and all Batch 5 hooks', () => {
  assert.match(swSrc, /english-cultivation-static-v20\.8\.49/);
  assert.match(swSrc, /\.\/p1-writing-reading-polish\.mjs/);
  assert.match(appSrc, /voiceSettingsPanel\(\),buildSettingsPanel\(\),dataSafetyPanel\(\)/);
  assert.match(appSrc, /attachWritingGoalAndRegisterBar/);
  assert.match(appSrc, /createVocabStreakPill/);
  assert.match(appSrc, /createDualChannelReadinessCard/);
});
