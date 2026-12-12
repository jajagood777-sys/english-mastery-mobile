import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  FONT_SCALES,
  shouldHoldWakeLock,
  playFeedbackTone,
  resolveFontScale,
  extractContrastFlashcards
} from '../p1-mobile-ergonomics.mjs';

test('#004 shouldHoldWakeLock activates on reading, speech, transfer, radio, and recording', () => {
  assert.equal(shouldHoldWakeLock({ page: 'reading' }), true);
  assert.equal(shouldHoldWakeLock({ page: 'speech' }), true);
  assert.equal(shouldHoldWakeLock({ page: 'home', radioOpen: true }), true);
  assert.equal(shouldHoldWakeLock({ page: 'home', recordingActive: true }), true);
  assert.equal(shouldHoldWakeLock({ page: 'home' }), false);
});

test('#007 playFeedbackTone respects muted/enabled flag safely in Node environment', () => {
  assert.equal(playFeedbackTone('correct', { enabled: false }), false);
  assert.equal(playFeedbackTone('correct', { enabled: true }), true);
});

test('#008 resolveFontScale supports 3 tiers and defaults cleanly to normal', () => {
  assert.equal(FONT_SCALES.length, 3);
  assert.equal(resolveFontScale('normal').scale, 1);
  assert.equal(resolveFontScale('large').scale, 1.12);
  assert.equal(resolveFontScale('xlarge').scale, 1.24);
  assert.equal(resolveFontScale('unknown').id, 'normal');
});

test('#016 extractContrastFlashcards extracts wrong_form -> right_form pairs from dualChannelBridge', () => {
  const cards = extractContrastFlashcards({
    dualChannelBridge: {
      items: [
        { id: 'c1', title: 'render', wrong_form: 'rendered every child look up', right_form: 'made every child look up', upgrade_target: 'render + O + Adj', paper_exposures: 2 },
        { id: 'c2', title: 'word_only', right_form: 'pervade', paper_exposures: 1 }
      ]
    }
  });
  assert.equal(cards.length, 1);
  assert.equal(cards[0].wrongForm, 'rendered every child look up');
  assert.equal(cards[0].rightForm, 'made every child look up');
  assert.equal(cards[0].exposures, 2);
});

test('v20.8.54 static wiring preserves release-safety line 2, sw precache, and all 4 P1 Batch 1 hooks', () => {
  const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appJs.split('\n')[1], /release-safety\.mjs/);
  assert.match(appJs, /p1-mobile-ergonomics\.mjs/);
  assert.match(appJs, /syncScreenWakeLock/);
  assert.match(appJs, /playFeedbackTone/);
  assert.match(appJs, /applyFontScale/);
  assert.match(appJs, /createContrastFlashcardWidget/);

  const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(swJs, /english-cultivation-static-v20\.8\.54/);
  assert.match(swJs, /p1-mobile-ergonomics\.mjs/);
});
