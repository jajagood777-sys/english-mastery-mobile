import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import {
  READING_THEMES,
  READING_FONT_FAMILIES,
  READING_FONT_SIZES,
  normalizeReadingPrefs,
  computeReadingProgressStats,
  recordReadingScrollProgress,
  getResumeReadingPrompt,
  buildEditorialByline,
  compactInlineGloss,
  resolveInlineWordGloss
} from '../reading-studio.mjs';

const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

test('v22.43.0: normalizeReadingPrefs handles defaults and validates theme/font/size/toggles', () => {
  assert.equal(APP_VERSION, '22.43.0');
  assert.equal(READING_THEMES.length, 3);
  assert.equal(READING_FONT_FAMILIES.length, 2);
  assert.equal(READING_FONT_SIZES.length, 4);

  const def = normalizeReadingPrefs({});
  assert.deepEqual(def, {
    theme: 'white',
    fontFamily: 'serif',
    fontSize: 'md',
    inlineGloss: false,
    tapLookup: true
  });

  const custom = normalizeReadingPrefs({
    readingTheme: 'sepia',
    readingFontFamily: 'sans',
    readingFontSize: 'xl',
    readingInlineGloss: true,
    readingTapLookup: false
  });
  assert.deepEqual(custom, {
    theme: 'sepia',
    fontFamily: 'sans',
    fontSize: 'xl',
    inlineGloss: true,
    tapLookup: false
  });

  const bad = normalizeReadingPrefs({ readingTheme: 'neon', readingFontSize: 'huge' });
  assert.equal(bad.theme, 'white');
  assert.equal(bad.fontSize, 'md');
});

test('v22.43.0: computeReadingProgressStats, recordReadingScrollProgress & getResumeReadingPrompt work cleanly', () => {
  const st = computeReadingProgressStats({ scrollPct: 50, wordCount: 480, wpm: 160 });
  assert.equal(st.pct, 50);
  assert.equal(st.wordsRead, 240);
  assert.equal(st.wordsRemaining, 240);
  assert.equal(st.minutesRemaining, 2);
  assert.match(st.label, /50% · ~2 min left/);

  const done = computeReadingProgressStats({ scrollPct: 99, wordCount: 480, wpm: 160 });
  assert.equal(done.label, '100% · Finished');

  const m1 = recordReadingScrollProgress({}, 'read-1', 42.4);
  assert.equal(m1['read-1'], 42);
  const prompt = getResumeReadingPrompt(m1, 'read-1');
  assert.equal(prompt.pct, 42);
  assert.match(prompt.label, /Resume where you left off \(42%\)/);

  assert.equal(getResumeReadingPrompt({ 'read-1': 5 }, 'read-1'), null);
  assert.equal(getResumeReadingPrompt({ 'read-1': 96 }, 'read-1'), null);
});

test('v22.43.0: resolveInlineWordGloss & compactInlineGloss return English-only gloss and IPA from offline stores', () => {
  const res = resolveInlineWordGloss('resilient', {
    marks: [{ id: 'm1', normalizedWord: 'resilient', savedGloss: { en: 'able to recover quickly from difficulties; tough', ipa: '/rɪˈzɪl.jənt/' } }],
    vocabularyPractice: [],
    originalWordArchive: [],
    items: []
  });
  assert.equal(res.isMarked, true);
  assert.equal(res.markId, 'm1');
  assert.equal(res.ipa, '/rɪˈzɪl.jənt/');
  assert.match(res.gloss, /able to recover quickly/);
  assert.equal(compactInlineGloss(res.gloss, 26), 'able to recover quickly f…');
  assert.equal(compactInlineGloss('纯中文不应作为英文微注'), '');
});

test('v22.43.0: buildEditorialByline and static wiring in app.js, sw.js, and styles.css', () => {
  const line = buildEditorialByline({ wordCount: 420, estimatedMinutes: 3, observedWpm: 155, matchedCount: 5 });
  assert.equal(line, '420 words · ~3 min · Pace 155 WPM · 5 target words');

  assert.ok(swJs.includes("'./reading-studio.mjs'"));
  assert.ok(swJs.includes('english-cultivation-static-v22.43.0'));
  assert.ok(appJs.includes('yd-reading-word-popover'));
  assert.ok(appJs.includes('yd-reading-progress-pill'));
  assert.ok(appJs.includes('Aa Typography & Reading Mode'));
  assert.ok(appJs.includes('⏭ Read & Next'));
  assert.ok(css.includes('.reading-article.theme-sepia'));
  assert.ok(css.includes('.reading-article.theme-night'));
  assert.ok(css.includes('.reading-word-popover'));
  assert.ok(css.includes('.reading-inline-gloss'));
});
