import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scheduleFsrsReview, bjtDateKey } from '../fsrs-engine.mjs';
import { validateVocabularyTask } from '../vocab.mjs';
import { buildStreamBCTestDrill, analyzeThreeRedLights } from '../p2-stream-ab-fusion.mjs';
import { compareSpellingAnswer, validateBackup } from '../core.mjs';
import { shouldAutoPauseAtSegmentEnd } from '../p1-oss-immersion-upgrades.mjs';
import { makeTtsCacheKey } from '../ai-tutor.mjs';

test('v22.4.5 Track 1: BJT dateKey prevents night->morning review drop & Hard never shrinks stability', () => {
  const nightBjt = Date.parse('2026-12-18T15:00:00Z');
  const morningBjt = Date.parse('2026-12-18T23:30:00Z');
  assert.notEqual(bjtDateKey(nightBjt), bjtDateKey(morningBjt));

  const mature = { s: 30, d: 5, reps: 5, lapses: 0, state: 'review', lastReviewMs: nightBjt - 30 * 86400000, lastReviewDay: '2026-11-18', distinctCorrectDays: ['2026-11-01', '2026-11-10', '2026-11-18'] };
  const afterHard = scheduleFsrsReview(mature, 2, { nowMs: nightBjt, cardKey: 'mature_word' });
  assert.ok(afterHard.s >= 30, `Hard should never shrink mature stability 30d -> got ${afterHard.s}`);
});

test('v22.4.5 Track 2 & 8: memoryHook preserved on pack import & vocabAuditLog preserved on reload', () => {
  const { valid, task } = validateVocabularyTask({
    id: 'W01',
    type: 'contextual_cloze',
    target: 'curator',
    prompt: 'Choose the word that best completes the sentence. Sentence: The museum _____ inspected the painting.',
    options: [{ id: 'A', text: 'curator' }, { id: 'B', text: 'flute' }, { id: 'C', text: 'lease' }, { id: 'D', text: 'shove' }],
    correct_option_ids: ['A'],
    explanation_en: 'A curator manages museum collections.',
    memoryHook: 'Root cur- (care): cares for museum pieces.'
  }, 0);
  assert.equal(valid, true);
  assert.equal(task.memoryHook, 'Root cur- (care): cares for museum pieces.');

  const migrated = validateBackup({ version: 1, items: [], attempts: [], sessions: [], vocabAuditLog: [{ type: 'undo', word: 'curator', at: '2026-12-18T00:00:00Z' }] });
  assert.equal(migrated.vocabAuditLog.length, 1);
});

test('v22.4.5 Track 7: Stream B C-Test accepts inflected forms & curly apostrophes, UK/US spelling passes, Writing Surgery safe', () => {
  const drill = buildStreamBCTestDrill('adapt', 'She adapted quickly and adapted well.');
  assert.ok(drill);
  assert.equal(drill.sentencePrompt.includes('adapted'), false, 'second occurrence must also be masked');
  assert.equal(drill.check('adapted'), true);
  assert.equal(drill.check('adapt'), true);

  assert.equal(compareSpellingAnswer('colour', 'color').status, 'correct');
  assert.equal(compareSpellingAnswer('organise', 'organize').status, 'correct');

  const writing = analyzeThreeRedLights("It’s important to avoid scrolling on my phone.");
  const itContr = (writing.surgeries || []).find(x => /it.s/i.test(x.original));
  assert.ok(itContr, 'iOS curly apostrophe contraction detected');
  const expanded = itContr.apply("It’s important.");
  assert.equal(itContr.fixed, 'It is', 'preserves sentence-initial capitalization');
  assert.equal(expanded, 'It is important.', 'auto-apply works on iOS curly apostrophes');
});

test('v22.4.5 Track 4, 9 & 10: offsetSec sign fixed, [hidden] CSS & offline boot-guard & SiliconFlow cache key', () => {
  const segs = [{ startSec: 0, endSec: 5, text: 'Hello' }, { startSec: 5, endSec: 10, text: 'World' }];
  // Large scrub jump >4s must NOT trigger auto-pause
  assert.deepEqual(shouldAutoPauseAtSegmentEnd(segs, 0.5, 6.0, { enabled: true, offsetSec: 0 }), { shouldPause: false, segmentIndex: -1 });
  // Positive offsetSec shifts audio time forward to match transcript (+offsetSec)
  assert.deepEqual(shouldAutoPauseAtSegmentEnd(segs, 3.8, 4.1, { enabled: true, offsetSec: 1.0 }), { shouldPause: true, segmentIndex: 0 });

  assert.ok(makeTtsCacheKey('hello', 'sf:alex').includes('sf:alex'));
  assert.ok(readFileSync(new URL('../styles.css', import.meta.url), 'utf8').includes('[hidden] { display: none !important; }'));
  assert.ok(readFileSync(new URL('../boot-guard.js', import.meta.url), 'utf8').includes('navigator.onLine === false'));
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes("cache:'reload'"));
});
