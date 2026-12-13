/**
 * p1-reading-doubletap-mark.mjs
 * iOS Safari + Desktop double-tap word mark resolver for YanDao Reading Chamber
 * (including Pure Paper Book mode).
 * Pure-additive ES module: zero side effects on import, 100% unit-testable.
 */

const WORD_CHAR_RE = /[A-Za-z0-9'-]/;
const HAS_LETTER_RE = /[A-Za-z]/;

// Cross-render shared state so calling render() inside touchend cannot reset
// the synthetic-dblclick dedupe window or scroll suppression timer on iOS Safari.
let globalLastTouchFireAt = 0;
let globalLastScrollAt = 0;

export function resetDoubleTapGlobalState() {
  globalLastTouchFireAt = 0;
  globalLastScrollAt = 0;
}

export function notifyReadingScrolled(now = Date.now()) {
  globalLastScrollAt = Number(now) || Date.now();
}

/**
 * Strip leading/trailing non-letter punctuation (apostrophes, hyphens, quotes)
 * while preserving internal apostrophes/hyphens like "don't" or "self-control".
 */
function trimWordEdges(raw, startIdx) {
  let s = 0;
  let e = raw.length;
  while (s < e && !/[A-Za-z]/.test(raw[s])) s += 1;
  while (e > s && !/[A-Za-z]/.test(raw[e - 1])) e -= 1;
  if (e <= s) return null;
  const word = raw.slice(s, e);
  if (!HAS_LETTER_RE.test(word) || word.length > 40) return null;
  return { word, start: startIdx + s, end: startIdx + e };
}

/**
 * Extract the English word at a character offset inside a paragraph string.
 * Handles taps directly on a word or 1 character adjacent to a word boundary.
 */
export function extractWordAtOffset(text, offset) {
  const src = String(text || '');
  if (!src) return null;
  const len = src.length;
  let pos = Math.max(0, Math.min(len - 1, Math.floor(Number(offset) || 0)));

  if (!WORD_CHAR_RE.test(src[pos])) {
    if (pos > 0 && WORD_CHAR_RE.test(src[pos - 1])) {
      pos -= 1;
    } else if (pos + 1 < len && WORD_CHAR_RE.test(src[pos + 1])) {
      pos += 1;
    } else {
      return null;
    }
  }

  let start = pos;
  let end = pos + 1;
  while (start > 0 && WORD_CHAR_RE.test(src[start - 1])) start -= 1;
  while (end < len && WORD_CHAR_RE.test(src[end])) end += 1;

  return trimWordEdges(src.slice(start, end), start);
}

/**
 * Match an existing reading mark in the same reading & paragraph so double-tapping
 * a marked word toggles it off cleanly regardless of slight offset drift.
 */
export function findReadingMarkMatch(marks, { readingId, paragraphIndex, normalizedWord, position, existingMarkId } = {}) {
  const list = Array.isArray(marks) ? marks : [];
  if (existingMarkId) {
    const byId = list.find(m => m && m.id === existingMarkId);
    if (byId) return byId;
  }
  const norm = String(normalizedWord || '').trim().toLowerCase();
  if (!norm) return null;
  const pIdx = Number(paragraphIndex);
  const pos = Number(position);
  const candidates = list.filter(m =>
    m &&
    m.readingId === readingId &&
    Number(m.paragraphIndex) === pIdx &&
    String(m.normalizedWord || m.wordText || '').trim().toLowerCase() === norm
  );
  if (!candidates.length) return null;
  if (!Number.isFinite(pos)) return candidates[0];
  const near = candidates.find(m => Math.abs((Number(m.position) || 0) - pos) <= 6);
  return near || candidates[0];
}

/**
 * Double-tap gesture detector for iOS Safari touch + desktop dblclick.
 * Rejects scroll/drag gestures (including mid-touch move & recent scroll)
 * and deduplicates synthetic dblclick across DOM re-renders.
 */
export function createDoubleTapWordDetector({
  maxIntervalMs = 320,
  maxDistancePx = 22,
  maxMovePx = 10,
  dedupeMs = 650,
  scrollSuppressMs = 300,
  useGlobalDedupe = true
} = {}) {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;
  let touchMoved = false;
  let lastTapTime = 0;
  let lastTapX = 0;
  let lastTapY = 0;
  let lastFiredAt = 0;

  return {
    onTouchStart(x, y) {
      touchStartX = Number(x) || 0;
      touchStartY = Number(y) || 0;
      touchActive = true;
      touchMoved = false;
    },
    onTouchMove(x, y) {
      if (!touchActive) return;
      const moveDist = Math.hypot((Number(x) || 0) - touchStartX, (Number(y) || 0) - touchStartY);
      if (moveDist > maxMovePx) {
        touchMoved = true;
        lastTapTime = 0;
      }
    },
    onTouchCancel() {
      touchActive = false;
      touchMoved = false;
      lastTapTime = 0;
    },
    onScroll(now = Date.now()) {
      touchActive = false;
      touchMoved = false;
      lastTapTime = 0;
      if (useGlobalDedupe) notifyReadingScrolled(now);
    },
    onTouchEnd(x, y, now = Date.now()) {
      const endX = Number(x) || 0;
      const endY = Number(y) || 0;
      const wasMoved = touchMoved;
      if (touchActive) {
        const moveDist = Math.hypot(endX - touchStartX, endY - touchStartY);
        touchActive = false;
        touchMoved = false;
        if (wasMoved || moveDist > maxMovePx) {
          lastTapTime = 0;
          return { isDoubleTap: false, reason: 'drag' };
        }
      }
      if (useGlobalDedupe && globalLastScrollAt > 0 && (now - globalLastScrollAt) >= 0 && (now - globalLastScrollAt) <= scrollSuppressMs) {
        lastTapTime = 0;
        return { isDoubleTap: false, reason: 'scroll' };
      }
      const dt = now - lastTapTime;
      const tapDist = Math.hypot(endX - lastTapX, endY - lastTapY);
      if (lastTapTime > 0 && dt > 0 && dt <= maxIntervalMs && tapDist <= maxDistancePx) {
        lastTapTime = 0;
        lastFiredAt = now;
        if (useGlobalDedupe) globalLastTouchFireAt = now;
        return { isDoubleTap: true, x: endX, y: endY };
      }
      lastTapTime = now;
      lastTapX = endX;
      lastTapY = endY;
      return { isDoubleTap: false, reason: 'first_tap' };
    },
    onDblClick(now = Date.now()) {
      const recentLocal = lastFiredAt > 0 && (now - lastFiredAt) >= 0 && (now - lastFiredAt) <= dedupeMs;
      const recentGlobal = useGlobalDedupe && globalLastTouchFireAt > 0 && (now - globalLastTouchFireAt) >= 0 && (now - globalLastTouchFireAt) <= dedupeMs;
      if (recentLocal || recentGlobal) {
        return { isDoubleTap: false, reason: 'deduped' };
      }
      lastFiredAt = now;
      return { isDoubleTap: true };
    }
  };
}

/**
 * Compute visible text offset inside a paragraph element, ignoring decorative
 * prosody annotations (.weak-form-ipa, .link-arc, .thought-slash).
 */
export function extractCleanMarkWord(markEl) {
  if (!markEl) return '';
  const dataWord = String(markEl.dataset?.word || '').trim();
  if (dataWord && HAS_LETTER_RE.test(dataWord)) return dataWord;
  let text = '';
  const walk = (node) => {
    if (!node) return;
    if (node.nodeType === 1) {
      const cls = node.classList;
      if (cls && (cls.contains('reading-inline-gloss') || cls.contains('weak-form-ipa') || cls.contains('link-arc') || cls.contains('thought-slash'))) {
        return;
      }
    }
    if (node.nodeType === 3) {
      text += node.nodeValue || '';
      return;
    }
    if (node.childNodes) {
      for (const child of node.childNodes) walk(child);
    }
  };
  walk(markEl);
  return text.trim();
}

export function computeCleanOffsetInParagraph(paragraphEl, targetNode, targetOffset) {
  if (!paragraphEl || !targetNode) return -1;
  let offset = 0;
  let found = false;
  const walk = (node) => {
    if (found || !node) return;
    if (node.nodeType === 1) {
      const cls = node.classList;
      if (cls && (cls.contains('reading-inline-gloss') || cls.contains('weak-form-ipa') || cls.contains('link-arc') || cls.contains('thought-slash'))) {
        return;
      }
    }
    if (node === targetNode) {
      if (node.nodeType === 3) {
        offset += Math.max(0, Math.min(node.nodeValue.length, targetOffset));
      } else if (node.childNodes) {
        for (let i = 0; i < Math.min(targetOffset, node.childNodes.length); i += 1) {
          walk(node.childNodes[i]);
          if (found) return;
        }
      }
      found = true;
      return;
    }
    if (node.nodeType === 3) {
      offset += (node.nodeValue || '').length;
      return;
    }
    if (node.childNodes) {
      for (const child of node.childNodes) {
        walk(child);
        if (found) return;
      }
    }
  };
  walk(paragraphEl);
  return found ? offset : -1;
}

/**
 * Resolve the tapped English word and its paragraph offset from screen coordinates (x, y)
 * or an existing <mark class="reading-mark"> element.
 */
export function resolveWordFromPointInParagraph(paragraphEl, paragraphText, x, y, targetEl = null) {
  if (!paragraphEl) return null;
  const cleanParaText = String(paragraphText || '').replace(/\*\*([^*\n]{1,60})\*\*/g, '$1');

  // 1. Direct hit on an already-marked <mark class="reading-mark"> (via targetEl or elementsFromPoint)
  let markEl = targetEl?.closest?.('mark.reading-mark') || null;
  if (!markEl && typeof document !== 'undefined' && typeof document.elementsFromPoint === 'function' && Number.isFinite(x) && Number.isFinite(y)) {
    try {
      const stack = document.elementsFromPoint(x, y) || [];
      markEl = stack.find(el => el && el.matches && el.matches('mark.reading-mark') && paragraphEl.contains(el)) || null;
    } catch {
      markEl = null;
    }
  }
  if (markEl && paragraphEl.contains(markEl)) {
    const word = extractCleanMarkWord(markEl);
    if (word && HAS_LETTER_RE.test(word)) {
      const pos = computeCleanOffsetInParagraph(paragraphEl, markEl, 0);
      return {
        word,
        position: pos >= 0 ? pos : Math.max(0, cleanParaText.toLowerCase().indexOf(word.toLowerCase())),
        existingMarkId: markEl.dataset?.markId || null,
        isExistingMark: true
      };
    }
  }

  // 2. Caret hit-test (iOS Safari / Chrome / Firefox)
  if (typeof document !== 'undefined' && Number.isFinite(x) && Number.isFinite(y)) {
    let caretNode = null;
    let caretOffset = 0;
    try {
      if (typeof document.caretRangeFromPoint === 'function') {
        const range = document.caretRangeFromPoint(x, y);
        if (range && paragraphEl.contains(range.startContainer)) {
          caretNode = range.startContainer;
          caretOffset = range.startOffset;
        }
      } else if (typeof document.caretPositionFromPoint === 'function') {
        const pos = document.caretPositionFromPoint(x, y);
        if (pos && paragraphEl.contains(pos.offsetNode)) {
          caretNode = pos.offsetNode;
          caretOffset = pos.offset;
        }
      }
    } catch {
      caretNode = null;
    }

    if (caretNode) {
      const parentMark = caretNode.nodeType === 1
        ? caretNode.closest?.('mark.reading-mark')
        : caretNode.parentElement?.closest?.('mark.reading-mark');
      if (parentMark && paragraphEl.contains(parentMark)) {
        const word = extractCleanMarkWord(parentMark);
        if (word && HAS_LETTER_RE.test(word)) {
          const pos = computeCleanOffsetInParagraph(paragraphEl, parentMark, 0);
          return {
            word,
            position: pos >= 0 ? pos : Math.max(0, cleanParaText.toLowerCase().indexOf(word.toLowerCase())),
            existingMarkId: parentMark.dataset?.markId || null,
            isExistingMark: true
          };
        }
      }
      const charOffset = computeCleanOffsetInParagraph(paragraphEl, caretNode, caretOffset);
      if (charOffset >= 0) {
        const extracted = extractWordAtOffset(cleanParaText, charOffset);
        if (extracted) {
          return {
            word: extracted.word,
            position: extracted.start,
            existingMarkId: null,
            isExistingMark: false
          };
        }
      }
    }
  }

  // 3. Fallback to browser selection (e.g. desktop dblclick)
  if (typeof window !== 'undefined' && window.getSelection) {
    const sel = window.getSelection();
    const rawSel = String(sel?.toString?.() || '').trim();
    if (rawSel && rawSel.split(/\s+/).length <= 3) {
      const trimmed = trimWordEdges(rawSel, 0);
      if (trimmed) {
        let pos = -1;
        if (sel.rangeCount) {
          const r = sel.getRangeAt(0);
          if (paragraphEl.contains(r.startContainer)) {
            pos = computeCleanOffsetInParagraph(paragraphEl, r.startContainer, r.startOffset);
          }
        }
        return {
          word: trimmed.word,
          position: pos >= 0 ? pos : Math.max(0, cleanParaText.toLowerCase().indexOf(trimmed.word.toLowerCase())),
          existingMarkId: null,
          isExistingMark: false
        };
      }
    }
  }

  return null;
}
