import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import {
  computeCleanOffsetInParagraph,
  extractCleanMarkWord,
  extractWordAtOffset,
  resolveWordFromPointInParagraph
} from '../p1-reading-doubletap-mark.mjs';

function makeClassList(classes = []) {
  const set = new Set(classes);
  return { contains: (c) => set.has(c) };
}

function makeTextNode(value, parent = null) {
  return { nodeType: 3, nodeValue: value, parentElement: parent };
}

function makeEl(tag, { classes = [], dataset = {}, children = [], parent = null } = {}) {
  const el = {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    classList: makeClassList(classes),
    dataset,
    childNodes: [],
    parentElement: parent,
    contains(target) {
      let cur = target;
      while (cur) {
        if (cur === el) return true;
        cur = cur.parentElement;
      }
      return false;
    },
    matches(sel) {
      if (sel === 'mark.reading-mark') return el.tagName === 'MARK' && el.classList.contains('reading-mark');
      return false;
    },
    closest(sel) {
      let cur = el;
      while (cur) {
        if (cur.matches && cur.matches(sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    get textContent() {
      return el.childNodes.map(c => (c.nodeType === 3 ? c.nodeValue : c.textContent)).join('');
    }
  };
  for (const child of children) {
    child.parentElement = el;
    el.childNodes.push(child);
  }
  return el;
}

test('v22.45.0 Bug #1: computeCleanOffsetInParagraph skips .reading-inline-gloss so words after a marked word resolve accurately', () => {
  assert.equal(APP_VERSION, '22.45.0');
  const paraText = 'Red banners fluttered above the stage while tea steamed.';
  const tBefore = makeTextNode('Red ');
  const tWord = makeTextNode('banners');
  const glossSpan = makeEl('span', {
    classes: ['reading-inline-gloss'],
    children: [makeTextNode('Long decorative strips of cloth…')]
  });
  const markEl = makeEl('mark', {
    classes: ['reading-mark'],
    dataset: { markId: 'm1', word: 'banners' },
    children: [tWord, glossSpan]
  });
  const tAfter = makeTextNode(' fluttered above the stage while tea steamed.');
  const paraEl = makeEl('p', {
    classes: ['reading-paragraph'],
    children: [tBefore, markEl, tAfter]
  });

  // Tap on 'fluttered' (offset 3 inside tAfter -> 'l' in 'fluttered')
  const offset = computeCleanOffsetInParagraph(paraEl, tAfter, 3);
  assert.equal(offset, 'Red banners fl'.length);
  const extracted = extractWordAtOffset(paraText, offset);
  assert.equal(extracted?.word, 'fluttered');

  // Tapping the already-marked word returns 'banners', never 'bannersLong decorative strips...'
  assert.equal(extractCleanMarkWord(markEl), 'banners');
  const markHit = resolveWordFromPointInParagraph(paraEl, paraText, 0, 0, markEl);
  assert.equal(markHit?.word, 'banners');
  assert.equal(markHit?.position, 4);

  // Also verify extractCleanMarkWord works even when dataset.word is absent
  const markNoData = makeEl('mark', {
    classes: ['reading-mark'],
    children: [makeTextNode('banners'), makeEl('span', { classes: ['reading-inline-gloss'], children: [makeTextNode('Long decorative strips')] })]
  });
  assert.equal(extractCleanMarkWord(markNoData), 'banners');
});

test('v22.45.0 Bug #2: stopGeminiAudio preserves readingPopoverState while setPage clears it, and popover buttons use popSnap fallback', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const p2Src = fs.readFileSync(new URL('../p2-flagship-v21.mjs', import.meta.url), 'utf8');

  const stopGeminiLine = appSrc.split('\n').find(l => l.startsWith('function stopGeminiAudio()'));
  assert.ok(stopGeminiLine, 'stopGeminiAudio exists');
  assert.ok(!stopGeminiLine.includes('clearReadingPopoverGuard()'), 'stopGeminiAudio must NOT wipe readingPopoverState when speaking a word');

  const setPageLine = appSrc.split('\n').find(l => l.startsWith('function setPage('));
  assert.ok(setPageLine, 'setPage exists');
  assert.ok(setPageLine.includes("activeReadingBookmarkId='';clearReadingPopoverGuard();"), 'setPage clears reading popover guard');

  assert.ok(appSrc.includes('const popSnap={...readingPopoverState};'), 'word popover snapshots state for resilient button handlers');
  assert.ok(appSrc.includes('btn("🤖 AI Explain",()=>{\n      const st=readingPopoverState||popSnap;'), 'AI Explain button uses resilient popSnap fallback');

  // Swipe-to-dismiss must not hijack button taps or tiny iOS touch jitter
  assert.ok(p2Src.includes("if (e.target?.closest?.('button, a, input, textarea, select, label')) return;"), 'bindSwipeToDismissSheet ignores interactive controls');
  assert.ok(p2Src.includes('if (dy <= 8) return;'), 'bindSwipeToDismissSheet applies 8px dead-zone before preventDefault');
});
