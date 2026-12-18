import test from 'node:test';
import assert from 'node:assert/strict';
import { computeActiveRms, computeLevelingGain, createAudioLeveler } from '../audio-leveler.mjs';
import {
  buildStreamAMemoryHook,
  buildStreamBCTestDrill,
  analyzeThreeRedLights,
} from '../p2-stream-ab-fusion.mjs';

test('audio-leveler ignores silent head/tail padding when computing active RMS', () => {
  // 1000 silent samples + 200 active samples at amplitude 0.25 + 1000 silent samples
  const samples = new Float32Array(2200);
  for (let i = 1000; i < 1200; i++) samples[i] = 0.25;
  const rms = computeActiveRms(samples, 0.015);
  assert.ok(Math.abs(rms - 0.25) < 0.005, `Expected ~0.25 active RMS, got ${rms}`);
});

test('audio-leveler equalizes loud word clip and quiet sentence clip toward same target RMS', () => {
  const loudWordRms = 0.28;
  const quietSentenceRms = 0.07;
  const wordGain = computeLevelingGain(loudWordRms);
  const sentenceGain = computeLevelingGain(quietSentenceRms);
  assert.ok(wordGain < 0.7, `Expected attenuation for loud word, got ${wordGain}`);
  assert.ok(sentenceGain > 1.7, `Expected boost for quiet sentence, got ${sentenceGain}`);
  // After applying gains, perceived levels match closely (~0.14)
  assert.ok(Math.abs(loudWordRms * wordGain - quietSentenceRms * sentenceGain) < 0.01);
});

test('audio-leveler gracefully falls back in headless/Node environments without AudioContext', async () => {
  const leveler = createAudioLeveler();
  const res = await leveler.levelForBlob({}, { size: 1200, type: 'audio/mpeg' }, 'k1');
  assert.equal(res.applied, false);
  assert.equal(res.gain, 1.0);
});

test('Stream A memory hook extracts morpheme weld, double-consonant trap, or explicit pack hook', () => {
  const explicit = buildStreamAMemoryHook({ target: 'mitigate', memoryHook: 'Mini-gate lowers flood risk.' });
  assert.equal(explicit.tactic, 'Pack Memory Hook');
  assert.equal(explicit.text, 'Mini-gate lowers flood risk.');

  const morph = buildStreamAMemoryHook({ target: 'unpredictable' });
  assert.equal(morph.tactic, 'Morpheme Weld');
  assert.match(morph.text, /un-/);

  const dbl = buildStreamAMemoryHook({ target: 'occur' });
  assert.equal(dbl.tactic, 'Spelling Trap Alert');
  assert.match(dbl.text, /cc/);
});

test('Stream B C-Test half-word active recall masks second half and accepts both full word and missing tail', () => {
  const drill = buildStreamBCTestDrill('sustainable', 'Cities need sustainable transport systems.');
  assert.ok(drill);
  assert.equal(drill.prefix, 'susta');
  assert.match(drill.sentencePrompt, /susta______/);
  assert.equal(drill.check('sustainable'), true);
  assert.equal(drill.check('inable'), true);
  assert.equal(drill.check('wrong'), false);
});

test('Stream A/B 3-Red-Light analyzer flags contractions, comma-however splice, and recent/resent slips with working fixes', () => {
  const draft = "It's clear, however, in resent years we discuss about this.";
  const res = analyzeThreeRedLights(draft);
  assert.equal(res.allGreen, false);
  assert.equal(res.lights[0].ok, false);
  assert.equal(res.lights[1].ok, false);
  assert.equal(res.lights[2].ok, false);
  assert.ok(res.surgeries.length >= 3);

  let fixed = draft;
  for (const s of res.surgeries) fixed = s.apply(fixed);
  assert.match(fixed, /it is clear; however,/i);
  assert.match(fixed, /in recent years/i);
});
