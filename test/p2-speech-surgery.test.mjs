import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BUILTIN_SPEECH_SURGERY_CARDS,
  BUILTIN_SURGERY_SPEECHES,
  normalizeSurgeryData,
  resolveSpeechSurgery,
  mergeBuiltinSurgerySpeeches
} from '../p2-speech-surgery.mjs';
import { APP_VERSION, normalizeSpeechEntries } from '../core.mjs';

test('v22.45.0: BUILTIN_SURGERY_SPEECHES includes C039 directly in the existing Speech pool with zero CJK and zero inline styles', () => {
  assert.equal(APP_VERSION, '22.45.0');
  assert.equal(BUILTIN_SPEECH_SURGERY_CARDS.length, 1);
  assert.equal(BUILTIN_SURGERY_SPEECHES.length, 1);
  const sp = BUILTIN_SURGERY_SPEECHES[0];
  assert.equal(sp.sourceId, 'C039');
  assert.ok(sp.scriptEn.includes('I strongly agree that it is imperative that schools impose strict restrictions on smartphone use'));
  assert.equal(sp.surgery.rows.length, 4);
  assert.ok(sp.surgery.rows[2].notes.some(n => n.includes('initially')));

  const merged = mergeBuiltinSurgerySpeeches([{ id: 'speech:pack:1', sourceId: 'SP1', title: 'Daily Speech', scriptEn: 'Hello '.repeat(12) }]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].sourceId, 'C039');

  const src = fs.readFileSync(new URL('../p2-speech-surgery.mjs', import.meta.url), 'utf8');
  assert.equal(/[\u4e00-\u9fff]/.test(src), false, 'p2-speech-surgery.mjs must contain zero CJK characters');
  assert.equal(/\.style\./.test(src), false, 'p2-speech-surgery.mjs must not set inline styles (CSP style-src self)');
});

test('v22.45.0: resolveSpeechSurgery returns null for plain speeches and structured rows for surgery speeches', () => {
  assert.equal(resolveSpeechSurgery({ id: 'speech:1', title: 'Plain', scriptEn: 'Hello world '.repeat(10) }), null);
  const res = resolveSpeechSurgery(BUILTIN_SURGERY_SPEECHES[0]);
  assert.ok(res && res.rows.length === 4);
  assert.equal(normalizeSurgeryData(null), null);
});

test('v22.45.0: normalizeSpeechEntries preserves optional surgery payload on imported packs', () => {
  const { speeches, errors } = normalizeSpeechEntries([
    {
      speech_id: 'sp-c039',
      title: 'C039 Smartphone Ban',
      script_en: 'I strongly agree that it is imperative that schools impose strict restrictions on smartphone use during study hours.',
      surgery: BUILTIN_SPEECH_SURGERY_CARDS[0]
    }
  ], 'pack-test');
  assert.equal(errors.length, 0);
  assert.equal(speeches.length, 1);
  assert.equal(speeches[0].surgery.cardCode, 'C039');
});

test('v22.45.0: app.js adds ZERO extra Speech toolbar buttons or extra cards, wiring directly into existing Synced Subtitles', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const swSrc = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const cssSrc = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.equal(appSrc.includes('🩺 1-to-1 Surgery'), false, 'Must not add an extra Speech toolbar button');
  assert.equal(appSrc.includes('createSpeechSurgeryPanel'), false, 'Must not add an extra standalone Surgery card');
  assert.ok(appSrc.includes('buildInlineSurgeryRowContent'));
  assert.ok(appSrc.includes('mergeBuiltinSurgerySpeeches'));
  assert.ok(swSrc.includes('english-cultivation-static-v22.45.0'));
  assert.ok(swSrc.includes('./p2-speech-surgery.mjs'));
  assert.ok(cssSrc.includes('.yd-sub-surgery-grid'));
  assert.ok(cssSrc.includes('html[data-theme="night"] .yd-sub-surgery-fix'));
});
