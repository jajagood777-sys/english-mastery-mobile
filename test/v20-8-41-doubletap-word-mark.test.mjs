import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  extractWordAtOffset,
  findReadingMarkMatch,
  createDoubleTapWordDetector
} from '../p1-reading-doubletap-mark.mjs';
import { collectCrossModuleLexicon } from '../cross-link.mjs';
import { extractLearnedVocabPool } from '../complex-imitation.mjs';
import { buildRadioPlaylist } from '../radio.mjs';
import { buildBattleReport, APP_VERSION } from '../core.mjs';

const ROOT = path.resolve('.');

test('v20.8.44: extractWordAtOffset resolves normal, hyphenated, and apostrophe words cleanly', () => {
  const para = "She didn't lose her self-control along the dusty road.";
  const roadHit = extractWordAtOffset(para, para.indexOf('road') + 2);
  assert.deepEqual(roadHit, { word: 'road', start: para.indexOf('road'), end: para.indexOf('road') + 4 });

  const hyphenHit = extractWordAtOffset(para, para.indexOf('self-control') + 5);
  assert.equal(hyphenHit?.word, 'self-control');

  const aposHit = extractWordAtOffset(para, para.indexOf("didn't") + 3);
  assert.equal(aposHit?.word, "didn't");

  // Boundary tap right on trailing period still resolves adjacent word "road"
  const periodHit = extractWordAtOffset(para, para.length - 1);
  assert.equal(periodHit?.word, 'road');
});

test('v20.8.44: createDoubleTapWordDetector handles iOS Safari touch, rejects drags, and dedupes dblclick', () => {
  const det = createDoubleTapWordDetector({ maxIntervalMs: 360, maxDistancePx: 30, maxMovePx: 14, dedupeMs: 450 });

  // Tap 1 + Tap 2 within 220ms at nearly same point -> double tap!
  det.onTouchStart(120, 300);
  assert.equal(det.onTouchEnd(121, 301, 1000).isDoubleTap, false);
  det.onTouchStart(124, 302);
  const hit = det.onTouchEnd(124, 303, 1220);
  assert.equal(hit.isDoubleTap, true);

  // Synthetic dblclick right after touch double-tap must be deduped
  assert.equal(det.onDblClick(1260).isDoubleTap, false);

  // Standalone desktop dblclick later succeeds
  assert.equal(det.onDblClick(2000).isDoubleTap, true);

  // Scroll/drag gesture must NEVER trigger double tap
  det.onTouchStart(100, 400);
  assert.equal(det.onTouchEnd(100, 440, 3000).reason, 'drag');
  det.onTouchStart(100, 440);
  assert.equal(det.onTouchEnd(100, 442, 3100).isDoubleTap, false);
});

test('v20.8.44: findReadingMarkMatch supports idempotent unmarking by id or position', () => {
  const marks = [
    { id: 'm1', readingId: 'r1', paragraphIndex: 0, wordText: 'road', normalizedWord: 'road', position: 49 }
  ];
  assert.equal(findReadingMarkMatch(marks, { existingMarkId: 'm1' })?.id, 'm1');
  assert.equal(findReadingMarkMatch(marks, { readingId: 'r1', paragraphIndex: 0, normalizedWord: 'road', position: 51 })?.id, 'm1');
  assert.equal(findReadingMarkMatch(marks, { readingId: 'r1', paragraphIndex: 1, normalizedWord: 'road', position: 51 }), null);
});

test('v20.8.44: double-tapped readingMarks propagate to Cross-Link, Complex Lab, Radio, and Battle Report', () => {
  const reading = {
    id: 'r-paper-1',
    title: 'Gu Zhen Ren Ch.1',
    text: 'He walked steadily along the mountain road without looking back.'
  };
  const marks = [
    {
      id: 'mark:r-paper-1:road:0:38',
      readingId: reading.id,
      sourceTitle: reading.title,
      paragraphIndex: 0,
      wordText: 'road',
      normalizedWord: 'road',
      originalSentence: reading.text,
      position: 38,
      markedAt: '2026-12-10T03:00:00.000Z',
      savedStatus: 'UNSAVED'
    },
    {
      id: 'mark:r-paper-1:dropped:0:10',
      readingId: reading.id,
      sourceTitle: reading.title,
      paragraphIndex: 0,
      wordText: 'steadily',
      normalizedWord: 'steadily',
      originalSentence: reading.text,
      position: 10,
      markedAt: '2026-12-10T03:01:00.000Z',
      savedStatus: 'UNSAVED',
      harvestTier: 'drop'
    }
  ];

  // 1. Cross-link lexicon picks up 'road' and excludes dropped 'steadily'
  const clList = collectCrossModuleLexicon({ readingMarks: marks, items: [], readings: [reading] });
  assert.ok(clList.some(x => String(x.word || x.target || '').toLowerCase() === 'road'), 'cross-link should include double-tapped wordText');
  assert.ok(!clList.some(x => String(x.word || x.target || '').toLowerCase() === 'steadily'), 'cross-link should skip dropped reading marks');

  // 2. Complex Imitation Lab word pool picks up 'road' and excludes dropped 'steadily'
  const complexPool = extractLearnedVocabPool({ readingMarks: marks, items: [] }, 12);
  assert.ok(complexPool.some(item => String(item.word || '').toLowerCase() === 'road'), 'complex lab should include double-tapped wordText');
  assert.ok(!complexPool.some(item => String(item.word || '').toLowerCase() === 'steadily'), 'complex lab should skip dropped reading marks');

  // 3. Pocket Radio picks up 'road' as reading_vocab flashcard
  const radioTracks = buildRadioPlaylist({ readingMarks: marks, readings: [reading], channel: 'today_full' });
  assert.ok(radioTracks.some(t => t.id === 'radio:rmark:road'), 'radio playlist should include double-tapped word');

  // 4. Battle Report captures reading mark evidence
  const report = buildBattleReport({
    session: { id: 's1', startedAt: '2026-12-10T03:00:00.000Z', endedAt: '2026-12-10T03:05:00.000Z', activeMs: 300000 },
    attempts: [],
    items: [],
    readingMarks: marks,
    readings: [reading],
    appVersion: APP_VERSION
  });
  assert.ok(report.readingMarkEvidence || report.readingMarksCount >= 1 || JSON.stringify(report).includes('road'));
});

test('v20.8.44: Pure Paper Book CSS highlights mark.reading-mark and sw.js precaches double-tap module', () => {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

  assert.match(css, /body\.pure-book-mode mark\.reading-mark\{[^}]*background:rgba\(217,119,6,0\.20\)/);
  assert.match(css, /\.reading-paragraph\{touch-action:manipulation;\}/);
  assert.match(sw, /p1-reading-doubletap-mark\.mjs/);
  assert.match(sw, /v20\.8\.44/);
  assert.match(app, /toggleReadingWordAt/);
  assert.match(app, /paper-mark-count-pill/);
  assert.equal(APP_VERSION, '20.8.44');
});
