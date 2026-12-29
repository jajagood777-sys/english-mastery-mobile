import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const cssSrc = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const coreSrc = fs.readFileSync(path.join(ROOT, 'core.mjs'), 'utf8');

test('v22.21.0: APP_VERSION is 22.21.0', () => {
  assert.match(coreSrc, /export const APP_VERSION = '22\.21\.0'/);
});

test('v22.21.0: global lexicon drawer wires instant English-English dict + Longman/Cambridge + cleans stale version label', () => {
  assert.match(appSrc, /🔍 English Dictionary & AI Coach/);
  assert.doesNotMatch(appSrc, /AI COACH \(20\.4\.5\)/);
  assert.match(appSrc, /const instantDictBox = div\("lexicon-instant-dict-box"\)/);
  assert.match(appSrc, /buildLearnerDictionaryLinks\(entry\?\.headword \|\| cleanW\)/);
  assert.match(appSrc, /readCachedEnglishDictionary\(cleanW\)/);
  assert.match(appSrc, /fetchEnglishDictionaryEntry\(cleanW\)/);
});

test('v22.21.0: Reading screen-1 prose priority collapses cross-link strip, removes duplicate estimate badge, and adds scroll-to-top pill', () => {
  assert.match(appSrc, /cross-link-strip cross-link-collapsible/);
  assert.doesNotMatch(appSrc, /const _est=createReadingEstimateBadge\(reading\.text\)/);
  assert.match(appSrc, /topFab\.id='yd-reading-top-btn'/);
  assert.match(cssSrc, /details\.cross-link-collapsible/);
  assert.match(cssSrc, /\.reading-target-strip \.row\{flex-wrap:nowrap !important;overflow-x:auto/);
  assert.match(cssSrc, /\.reading-top-fab\{/);
});

test('v22.21.0: Speech Chamber subtitles include 1-tap quick word lookup and clean ended status', () => {
  assert.match(appSrc, /radio-sub-lookup-btn/);
  assert.match(appSrc, /selectedParagraphText=seg\.text;/);
  assert.doesNotMatch(appSrc, /听完并不等于已完成跟读或背诵/);
});

test('v22.21.0: Practice screens remove instruction boilerplate and use compact 1-row top bar', () => {
  assert.match(appSrc, /practice-top practice-top-compact/);
  assert.doesNotMatch(appSrc, /浏览器朗读不是真人录音，也不提供发音评分。/);
  assert.doesNotMatch(appSrc, /点上方「朗读英文」听出缺失词即可，不需要输入整句话。/);
  assert.doesNotMatch(appSrc, /原句已隐藏，请根据记忆输入整句话。/);
  assert.doesNotMatch(appSrc, /这是自我评价，不是自动英语评分。/);
});

test('v22.21.0: Cohesive night surface extends to lexicon drawer, AI panels, inputs, and top FAB', () => {
  assert.match(cssSrc, /body\.reading-night-surface \.lexicon-drawer-panel/);
  assert.match(cssSrc, /body\.reading-night-surface \.lexicon-instant-dict-box/);
  assert.match(cssSrc, /body\.reading-night-surface \.reading-top-fab/);
});

test('v22.21.0: Critical GitHub CI Playwright E2E labels remain 100% intact', () => {
  assert.match(appSrc, /Read English Material/);
  assert.match(appSrc, /Finish Reading & Next Stage/);
  assert.match(appSrc, /Spelling · Item \$\{j\.spellingIndex\+1\} \/ \$\{tasks\.length\}/);
  assert.match(appSrc, /Show Script/);
});
