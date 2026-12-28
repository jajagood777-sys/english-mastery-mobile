import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import { buildListeningMicroCloze, evaluateListeningMicroCloze } from '../discourse.mjs';
import {
  BUILTIN_SURGERY_SPEECHES,
  mergeBuiltinSurgerySpeeches,
  isFictionRetellingSpeech
} from '../p2-speech-surgery.mjs';

const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const cssSrc = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const swSrc = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

test('v22.6.0: buildListeningMicroCloze masks 1-3 weak-form words and builds deterministic confusable word bank', () => {
  assert.equal(APP_VERSION, '22.11.1');
  const sent = 'Excessive phone use deprives students of sustained concentration during lessons in school.';
  const c1 = buildListeningMicroCloze(sent);
  const c2 = buildListeningMicroCloze(sent);
  assert.equal(c1.hasCloze, true);
  assert.ok(c1.slots.length >= 1 && c1.slots.length <= 3);
  assert.deepEqual(c1.bank, c2.bank, 'Word bank order must be deterministic across re-renders');
  assert.ok(c1.bank.length >= c1.slots.length + 2, 'Word bank must include confusable distractors');
  for (const s of c1.slots) {
    assert.ok(c1.bank.includes(s.answer), `Bank must contain answer "${s.answer}"`);
  }

  const exactRes = evaluateListeningMicroCloze(c1, c1.slots.map(s => s.answer));
  assert.equal(exactRes.allCorrect, true);
  assert.equal(exactRes.verdict, 'exact');
  assert.equal(exactRes.correct, c1.slots.length);

  const wrongRes = evaluateListeningMicroCloze(c1, c1.slots.map(() => 'zzz'));
  assert.equal(wrongRes.allCorrect, false);
  assert.equal(wrongRes.verdict, 'wrong');
  assert.equal(wrongRes.correct, 0);
});

test('v22.6.0: Stage 5 Listening replaces forced full-sentence dictation box with pre-script zero-typing micro-cloze', () => {
  assert.ok(appSrc.includes('Step 1 · Blind Weak-Form Check (Zero Typing)'));
  assert.ok(appSrc.includes('Check Weak Forms'));
  assert.equal(appSrc.includes('Write the sentence you heard'), false, 'Forced full-sentence dictation prompt must be removed');
  assert.equal(appSrc.includes('Type the English sentence you heard'), false, 'Forced full-sentence dictation textarea must be removed');
  assert.ok(cssSrc.includes('.listening-micro-cloze-card'));
  assert.ok(cssSrc.includes('.yd-cloze-chip'));
  assert.ok(cssSrc.includes('html[data-theme="night"] .listening-micro-cloze-card'));
});

test('v22.6.0: Stage 6 Speech prioritizes Side-by-Side Surgery FIRST and deprioritizes generic fiction retellings', () => {
  const fiction = {
    id: 'speech:pack:fiction1',
    sourceId: 'SP_FICT',
    title: 'How Zhao Lianyun Plans Her First Aperture Economy (Band 7.5 Retelling)',
    sourceType: 'Reading Retelling',
    scriptEn: 'Zhao Lianyun planned her first aperture economy carefully.'
  };
  const standard = {
    id: 'speech:pack:std1',
    sourceId: 'SP_STD',
    title: 'IELTS Part 2: A Book That Influenced You',
    sourceType: 'IELTS Speaking',
    scriptEn: 'Reading daily builds calm focus over time.'
  };
  assert.equal(isFictionRetellingSpeech(fiction), true);
  assert.equal(isFictionRetellingSpeech(standard), false);
  assert.equal(isFictionRetellingSpeech(BUILTIN_SURGERY_SPEECHES[0]), false);

  const merged = mergeBuiltinSurgerySpeeches([fiction, standard]);
  assert.equal(merged[0].sourceId, 'C039', 'Side-by-Side Surgery speech must be first by default');
  assert.equal(merged[1].sourceId, 'SP_STD', 'Standard non-fiction speech must come before fiction retelling');
  assert.equal(merged[2].sourceId, 'SP_FICT', 'Fiction retelling must be sorted last');
});

test('v22.6.0: Speech playback never hijacks Reading Passage bookmarks or Dynamic Island title, and unlocks seekable cloud audio', () => {
  assert.ok(appSrc.includes("const isReadingCaller=useBookmark!==null?Boolean(useBookmark)"));
  assert.ok(appSrc.includes('useBookmark: false, mediaTitle:'));
  assert.ok(appSrc.includes('const ensureSeekableSpeechAudio = async'));
  assert.ok(appSrc.includes("album:'Speech Chamber'") || appSrc.includes("album: 'Speech Chamber'"));
  assert.ok(swSrc.includes('english-cultivation-static-v22.11.1'));
});
