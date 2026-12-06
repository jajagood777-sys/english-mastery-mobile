import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {englishSpellingCue, splitSpellingCueParts} from '../english-first.mjs';
import {pcm16ToWavBytes, isLikelyStaticNoiseWav} from '../ai-tutor.mjs';

test('v20.8.20: splitSpellingCueParts visually separates meaning clue from cloze sentence', () => {
  const cue = englishSpellingCue({
    target: 'repatriate',
    prompt_mode: 'meaning_to_spelling',
    cue_en: 'send someone back to home country. The embassy helped _______ stranded travellers.'
  });
  assert.equal(cue.meaningClue, 'send someone back to home country.');
  assert.equal(cue.sentenceCloze, 'The embassy helped _______ stranded travellers.');
  const separate = splitSpellingCueParts('calm, quiet, and unhurried', 'He kept his tone _____ despite the panic.');
  assert.equal(separate.meaningClue, 'calm, quiet, and unhurried');
  assert.equal(separate.sentenceCloze, 'He kept his tone _____ despite the panic.');
});

test('v20.8.20: isLikelyStaticNoiseWav flags constant white noise and allows normal speech-like waveform', () => {
  const sr = 24000;
  const n = sr * 2;
  // White noise
  const noisePcm = new Uint8Array(n * 2);
  const nv = new DataView(noisePcm.buffer);
  let seed = 1234567;
  for (let i = 0; i < n; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const s = ((seed >>> 16) - 32768) >> 2;
    nv.setInt16(i * 2, s, true);
  }
  const noiseWav = pcm16ToWavBytes(noisePcm, sr, 1);
  assert.equal(isLikelyStaticNoiseWav(noiseWav), true);

  // Speech-like 220Hz modulated tone with pauses
  const speechPcm = new Uint8Array(n * 2);
  const sv = new DataView(speechPcm.buffer);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = (t % 0.6) < 0.35 ? 1.0 : 0.02;
    const s = Math.round(Math.sin(2 * Math.PI * 220 * t) * 8000 * env);
    sv.setInt16(i * 2, s, true);
  }
  const speechWav = pcm16ToWavBytes(speechPcm, sr, 1);
  assert.equal(isLikelyStaticNoiseWav(speechWav), false);
});

test('v20.8.20: styles.css enforces touch-action manipulation to block iOS double-tap zoom', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /touch-action:\s*manipulation/);
  assert.match(css, /\.spelling-clue-box/);
  assert.match(css, /\.spelling-sentence-card/);
});
