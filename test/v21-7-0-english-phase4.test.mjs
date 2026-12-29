import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { COMIC_MODE_META, renderComicTheaterMarkup, createComicTheaterSessionState } from '../p2-comic-theater.mjs';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');

test('v22.27.1 version & service worker bumped cleanly', () => {
  assert.equal(pkg.version, '22.27.1');
  assert.match(sw, /english-cultivation-static-v22\.27\.1/);
});

test('v22.27.1 Phase 4 English immersion: Comic Theater stage, modes & markup are English', () => {
  assert.match(app, /comicTheater:'Comic Theater'/);
  assert.equal(COMIC_MODE_META.missing_panel.label, 'Missing-Panel Deduction');
  assert.equal(COMIC_MODE_META.aperture_gambit.label, 'Aperture Gambit');
  assert.equal(COMIC_MODE_META.silent_chain.label, 'Silent Chain');
  assert.equal(COMIC_MODE_META.boss_remix.label, 'Weekly Boss Remix');

  const st = createComicTheaterSessionState({ id: 'ct1', mode: 'missing_panel', obligatory_words: ['defer', 'mitigate', 'resilient'] });
  const html = renderComicTheaterMarkup({
    prompt: { id: 'ct1', mode: 'missing_panel', title: 'Test', obligatory_words: ['defer', 'mitigate', 'resilient'], model_narration_en: 'Sample model.' },
    session: { ...st, modelUnlocked: true },
    index: 0,
    total: 1,
    hasRecorded: true, modelUnlocked: true,
  });
  assert.match(html, /Obligatory Words/);
  assert.match(html, /C1 Model Unlocked/);
  assert.match(html, /Connector Spark/);
});

test('v22.27.1 Phase 4 English immersion: Speech, Complex Lab, Pocket Radio & Study Controls are English', () => {
  for (const label of [
    '15s Outline',
    'Retell Timer',
    'Fluency Speed-Up (24→18→14s)',
    'Steady Clarity (20s×3)',
    'Retell Self-Check · Compare',
    'Compare (Model → Me)',
    "Today's Speech Drills",
    'Echo Imitate',
    'Peek Model',
    'Voice to English Draft',
    'Submit & View Model',
    'Start Daily Practice',
    'Due Review Only',
    'Random Mock Question',
    'Save Moment',
    'AI English Lookup / Check',
    'Export Companion ZIP (w/ Audio)',
  ]) {
    assert.ok(app.includes(label), `app.js should include Phase 4 English label "${label}"`);
  }
});
