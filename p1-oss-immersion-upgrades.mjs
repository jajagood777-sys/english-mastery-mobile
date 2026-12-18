/**
 * YanDao v20.8.32 — Pure-Additive Open-Source Immersion Upgrades
 * Grounded in GitHub open-source language-learning projects:
 * 1) asbplayer & FluentAnyLang: Auto-Pause at end of each subtitle line for shadowing/echo
 * 2) asbplayer & LinguaCafe: Word-status highlighting inside synced subtitles (weak/T0 vs known)
 * 3) QWERTY Learner & nolanzhao/learn-english: Character-level spelling diff & whole-word muscle-memory reset
 */

export function shouldAutoPauseAtSegmentEnd(segments = [], prevSec = 0, curSec = 0, { enabled = false, offsetSec = 0, pausedIndices = null } = {}) {
  if (!enabled || !Array.isArray(segments) || !segments.length) return { shouldPause: false, segmentIndex: -1 };
  // v22.4.5: Align offsetSec sign with findActiveTranscriptIndex (+offsetSec) and ignore >4s manual scrub jumps
  const adjPrev = Number(prevSec) + Number(offsetSec || 0);
  const adjCur = Number(curSec) + Number(offsetSec || 0);
  if (adjCur <= adjPrev || (adjCur - adjPrev) > 4.0) return { shouldPause: false, segmentIndex: -1 };
  for (let i = 0; i < segments.length; i++) {
    if (pausedIndices && pausedIndices.has(i)) continue;
    const endSec = Number(segments[i]?.endSec);
    if (!Number.isFinite(endSec) || endSec <= 0) continue;
    if (adjPrev < endSec - 0.08 && adjCur >= endSec - 0.08) {
      return { shouldPause: true, segmentIndex: i };
    }
  }
  return { shouldPause: false, segmentIndex: -1 };
}

export function appendStatusAnnotatedSubtitle(container, text = '', { weakWords = new Set(), knownWords = new Set() } = {}) {
  if (!container) return;
  const raw = String(text || '');
  const tokens = raw.split(/([A-Za-z]+(?:'[A-Za-z]+)?)/g);
  tokens.forEach(tok => {
    if (!tok) return;
    const lower = tok.toLowerCase();
    if (/^[a-z]/.test(lower) && weakWords && weakWords.has(lower)) {
      const span = document.createElement('span');
      span.className = 'yd-sub-word-weak';
      span.title = 'Needs review / missed word';
      span.textContent = tok;
      container.append(span);
    } else if (/^[a-z]/.test(lower) && knownWords && knownWords.has(lower)) {
      const span = document.createElement('span');
      span.className = 'yd-sub-word-known';
      span.textContent = tok;
      container.append(span);
    } else {
      container.append(document.createTextNode(tok));
    }
  });
}

export function computeSpellingCharDiff(typed = '', target = '') {
  const a = String(typed || '').trim().toLowerCase();
  const b = String(target || '').trim().toLowerCase();
  const maxLen = Math.max(a.length, b.length);
  const cells = [];
  let matches = 0;
  for (let i = 0; i < maxLen; i++) {
    const chT = a[i] || '';
    const chB = b[i] || '';
    const ok = Boolean(chT && chB && chT === chB);
    if (ok) matches++;
    cells.push({ index: i, typed: chT, expected: chB, ok });
  }
  return {
    cells,
    exactMatch: a.length > 0 && a === b,
    accuracyPct: b.length ? Math.round((matches / b.length) * 100) : 0,
  };
}
