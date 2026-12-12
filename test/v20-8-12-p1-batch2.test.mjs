import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  FLUENCY_ROUNDS,
  buildSpellingHintLadder,
  lookupWordFamily,
  pickAntiSycophancyPrompt
} from '../p1-spelling-fluency.mjs';

test('#025 buildSpellingHintLadder produces boundary letters, length, and syllable chunks', () => {
  const res = buildSpellingHintLadder('pervade');
  assert.equal(res.length, 7);
  assert.match(res.boundary, /^p _ _ _ _ _ e/);
  assert.ok(res.syllables.includes('·'));
});

test('#027 lookupWordFamily returns curated IELTS word families for core terms', () => {
  const fam = lookupWordFamily('plainly');
  assert.ok(fam);
  assert.ok(fam.members.some(m => m.startsWith('plain ')));
  const fam2 = lookupWordFamily('acquisition');
  assert.ok(fam2);
  assert.ok(fam2.members.some(m => m.startsWith('acquire')));
  assert.equal(lookupWordFamily('zzzz'), null);
});

test('#045 & #048 FLUENCY_ROUNDS enforces 60->45->30 and pickAntiSycophancyPrompt rotates cleanly', () => {
  assert.deepEqual(FLUENCY_ROUNDS.map(r => r.seconds), [60, 45, 30]);
  const p0 = pickAntiSycophancyPrompt(0);
  const p1 = pickAntiSycophancyPrompt(1);
  assert.ok(p0.en && p0.zh);
  assert.notEqual(p0.en, p1.en);
});

test('v20.8.54 static wiring preserves release-safety line 2, sw precache, and all P1 Batch 2 hooks', () => {
  const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appJs.split('\n')[1], /release-safety\.mjs/);
  assert.match(appJs, /p1-spelling-fluency\.mjs/);
  assert.match(appJs, /createSpellingHintLadderBar/);
  assert.match(appJs, /spellingAudioOnly/);
  assert.match(appJs, /createWordFamilyCard/);
  assert.match(appJs, /createFluency432Widget/);
  assert.match(appJs, /createAntiSycophancyCard/);

  const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(swJs, /english-cultivation-static-v20\.8\.54/);
  assert.match(swJs, /p1-spelling-fluency\.mjs/);
});
