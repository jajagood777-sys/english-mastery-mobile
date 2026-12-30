import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildAntiSpoilerMeaningQuizTask,
  buildAntiSpoilerDelayedRetestTask,
} from '../p1-wakeup-dialogue-stage.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

test('v22.31.0: speakDeviceLineAsync invokes selectedSpeechVoice() as a function and retains active utterance for iOS Safari', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.doesNotMatch(appSrc, /if\s*\(\s*selectedSpeechVoice\s*\)\s*u\.voice\s*=\s*selectedSpeechVoice\s*;/,
    'Must NEVER assign selectedSpeechVoice function reference directly to u.voice');
  assert.match(appSrc, /const voice=typeof selectedSpeechVoice==='function'\?selectedSpeechVoice\(\):null;/,
    'speakDeviceLineAsync must call selectedSpeechVoice()');
  assert.match(appSrc, /function primeIosSpeechSynthesis\(\)/,
    'Must define primeIosSpeechSynthesis() to synchronously unlock iOS Safari speechSynthesis');
  assert.match(appSrc, /stopSpeech\(\);\s*primeIosSpeechSynthesis\(\);/,
    'speakDialogueSequence must call primeIosSpeechSynthesis() synchronously before any await');
  assert.match(appSrc, /activeDialogueUtterance=u;/,
    'Must retain active SpeechSynthesisUtterance to prevent iOS Safari GC dropping onend');
});

test('v22.31.0: Vocabulary 正向计时 chip has data-live-journey-timer and ticks every second in lockstep with #yd-live-study-timer', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.match(appSrc, /_vc\.id='yd-vocab-journey-timer';_vc\.dataset\.liveJourneyTimer=["']Elapsed ["'];/,
    'Vocabulary 正向计时 chip must declare id and data-live-journey-timer');
  assert.match(appSrc, /document\.querySelectorAll\('\[data-live-journey-timer\]'\)\.forEach/,
    '1-second interval must update all [data-live-journey-timer] chips in lockstep with #yd-live-study-timer');
});

test('v22.31.0: buildAntiSpoilerMeaningQuizTask flips word-pick spoiler into genuine 4-option meaning match', () => {
  const targetTask = {
    id: 'v1',
    type: 'contextual_cloze',
    target: 'plainly',
    targetSense: 'clearly and directly, without hiding anything',
    prompt: 'Choose the word that best completes the sentence.\nSentence: He stated his opinion ______ so the whole team understood the plan.',
    options: [
      { id: 'A', text: 'allure' },
      { id: 'B', text: 'disdained' },
      { id: 'C', text: 'foraging' },
      { id: 'D', text: 'plainly' },
    ],
    correctOptionIds: ['D'],
  };
  const pool = [
    targetTask,
    { id: 'v2', target: 'allure', targetSense: 'the quality of being powerfully attractive' },
    { id: 'v3', target: 'disdained', targetSense: 'considered unworthy of respect' },
    { id: 'v4', target: 'foraging', targetSense: 'searching widely for food or provisions' },
  ];
  const flipped = buildAntiSpoilerMeaningQuizTask(targetTask, pool);
  assert.equal(flipped.type, 'meaning_match');
  assert.equal(flipped.antiSpoilerTransformed, true);
  assert.equal(flipped.options.length, 4);
  // None of the 4 option texts should be the literal word "plainly"
  assert.equal(flipped.options.some(o => o.text.toLowerCase() === 'plainly'), false);
  const correctOpt = flipped.options.find(o => flipped.correctOptionIds.includes(o.id));
  assert.equal(correctOpt?.text, 'clearly and directly, without hiding anything');
});

test('v22.31.0: buildAntiSpoilerDelayedRetestTask removes dialogue sentence echo and tests meaning-to-word recall', () => {
  const task = {
    id: 'v1',
    type: 'contextual_cloze',
    target: 'plainly',
    targetSense: 'clearly and directly, without hiding anything',
    prompt: 'Sentence: He stated his opinion ______ so the whole team understood the plan.',
  };
  const delayed = buildAntiSpoilerDelayedRetestTask(task);
  assert.equal(delayed.antiSpoilerDelayed, true);
  assert.match(delayed.prompt, /clearly and directly/);
  assert.doesNotMatch(delayed.prompt, /He stated his opinion/);
});

test('v22.31.0: VERSION matches 22.31.0 across core.mjs, sw.js, and package.json', () => {
  const core = fs.readFileSync(path.join(ROOT, 'core.mjs'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.match(core, /APP_VERSION\s*=\s*['"]22\.31\.0['"]/);
  assert.match(sw, /22\.31\.0/);
  assert.equal(pkg.version, '22.31.0');
});
