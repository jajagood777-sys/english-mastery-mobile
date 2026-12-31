import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  COMPLEX_FRAME_TYPES,
  evaluateComplexSwapOffline,
  extractSpeechComplexDrills
} from '../complex-imitation.mjs';

test('v22.43.0 evaluateComplexSwapOffline checks frame trigger, linked words, and spoken length offline', () => {
  const concession = COMPLEX_FRAME_TYPES.find(f => f.id === 'concession');
  const good = evaluateComplexSwapOffline({
    userSentence: 'Even though my morning schedule gets tight, setting clear priorities keeps me calm all day.',
    frame: concession,
    targetWords: [{ word: 'priority' }, { word: 'schedule' }]
  });
  assert.equal(good.checks.hasFrame, true);
  assert.equal(good.checks.hasLinkedWord, true);
  assert.equal(good.checks.goodLength, true);
  assert.ok(good.matchedWords.includes('schedule'));
  assert.match(good.levelLabel, /Solid Frame/);

  const missingFrame = evaluateComplexSwapOffline({
    userSentence: 'My schedule is busy.',
    frame: concession,
    targetWords: [{ word: 'priority' }]
  });
  assert.equal(missingFrame.checks.hasFrame, false);
  assert.equal(missingFrame.checks.goodLength, false);
});

test('v22.43.0 extractSpeechComplexDrills extracts multi-clause spoken complex sentences from today speeches', () => {
  const drills = extractSpeechComplexDrills([
    {
      id: 'sp-1',
      title: 'Fang Yuan Refuses the Merman Elder',
      scriptEn: 'At this crucial moment, the merman elder tried to contact Fang Yuan and promised that he would offer huge benefits if he stayed out of the conflict. Fang Yuan flatly declined the offer, saying it went against his nature because he had lived long enough to live without a mask.'
    }
  ]);
  assert.ok(drills.length >= 2);
  for (const d of drills) {
    assert.equal(d.isFromTodaySpeech, true);
    assert.ok(d.chunks.includes('/'));
    assert.ok(d.skeleton.includes('[___]'));
    assert.ok(d.defaultWords.length >= 1);
  }
});

test('v22.43.0 Speech Chamber fixes live blur, real-audio sentence echo, and adds retelling A/B + Complex Lab upgrades', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const p2Src = fs.readFileSync(new URL('../p2-flagship-v21.mjs', import.meta.url), 'utf8');
  const cssSrc = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

  // Speech blur fix (readingBlurMode wired without page reset)
  assert.match(appSrc, /if\(readingBlurMode\)masked=true;/);
  assert.match(appSrc, /applySpeechMaskState/);
  // Real-audio sentence-synced echo shadowing (no hardcoded sp?.text / false toast)
  assert.match(appSrc, /playSpeechSegmentForEcho/);
  assert.match(appSrc, /activeEchoStopSec/);
  assert.doesNotMatch(appSrc, /当前没有可朗读的示范句/);
  assert.match(p2Src, /onStopSentence/);
  assert.match(p2Src, /onNextSentence/);
  assert.match(p2Src, /_syncBlur/);
  // Built-in speech retelling recorder + A/B compare
  assert.match(appSrc, /speech-retell-rec-panel/);
  // Complex Lab upgrades: offline checker, Stage 2 peek, Echo shadowing, voice dictation, today speech bridge
  assert.match(appSrc, /evaluateComplexSwapOffline/);
  assert.match(appSrc, /extractSpeechComplexDrills/);
  assert.match(appSrc, /complexStage2Peek/);
  assert.match(appSrc, /complex-echo-status/);
  assert.match(appSrc, /renderDictationAssistButton\(swapInput\)/);
  // Night-mode mobile-nav contrast fix
  assert.match(cssSrc, /html\[data-theme="night"\] \.mobile-nav/);
});
