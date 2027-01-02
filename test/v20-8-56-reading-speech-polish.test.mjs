import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';

test('v22.59.2 Reading & Speech polish removes clutter and fixes night/font/AI/retelling UX', () => {
  assert.equal(APP_VERSION, '22.59.2');
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const cssSrc = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

  // 1. Slim inline Longman & Cambridge links inside popover (no bulky jump bar)
  assert.ok(appSrc.includes('reading-popover-mini-links'));
  assert.ok(!appSrc.includes('reading-dict-jump-bar'));

  // 2. Cohesive reading night surface toggled & cleaned on page switch
  assert.ok(appSrc.includes("document.body.classList.toggle('reading-night-surface',rPrefs.theme==='night')"));
  assert.ok(appSrc.includes("document.body.classList.remove('pure-book-mode','sentence-focus-mode','reading-night-surface')"));
  assert.ok(cssSrc.includes('body.reading-night-surface'));

  // 3. Authoritative font-size CSS steps override late rules
  assert.ok(cssSrc.includes('#reading-article.reading-article.font-xl p.reading-paragraph'));
  assert.ok(cssSrc.includes('23.5px !important'));

  // 4. Removed cryptic 行间微注 toggle
  assert.ok(!appSrc.includes('💬 行间微注'));

  // 5. Full-width AI sentence breakdown with sentence picker outside moreGrid
  assert.ok(appSrc.includes('reading-ai-sentence-wrap'));
  assert.ok(appSrc.includes('reading-ai-sent-select'));
  assert.ok(cssSrc.includes('.reading-ai-sentence-wrap .ai-tutor-output'));

  // 6. Retelling reference uses compact scroll-to-article instead of dumping full passage
  assert.ok(appSrc.includes('⬆ Back to Passage'));
  assert.ok(!appSrc.includes('Original passage: ${reading.text}'));

  // 7. Speech Chamber decluttered & single-row quick bar
  assert.ok(appSrc.includes('speech-quick-row-single'));
  assert.ok(!appSrc.includes('言道演讲 · SPEECH CHAMBER'));
  assert.ok(!appSrc.includes('今日 Journey · 演讲阶段'));
  assert.ok(!appSrc.includes('练习反馈（由你确认）'));
  assert.ok(!appSrc.includes('我已尝试影子跟读'));
});
