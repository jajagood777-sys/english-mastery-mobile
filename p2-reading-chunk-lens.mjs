// v22.14.0 Zero-DOM-Mutation Reading Intelligence Engine
// CSS Custom Highlight API (MWE Collocations + Discourse-Marker Pivots)
// + FSRS-6 Progressive Fade-to-Clean Gloss Tiering (active / peek / clean)
// Pure ESM, zero dependencies, 0 CJK.

export const READING_LENS_VERSION = '22.14.0';

export const MAX_ACTIVE_GLOSS_PER_PARAGRAPH = 4;

export const CURATED_MWE_CHUNKS = Object.freeze([
  'shed light on',
  'at the expense of',
  'take into account',
  'take into consideration',
  'pave the way for',
  'give rise to',
  'in the long run',
  'play a pivotal role',
  'play a crucial role',
  'by virtue of',
  'on the verge of',
  'come to terms with',
  'strike a balance',
  'bear in mind',
  'keep in mind',
  'in accordance with',
  'at odds with',
  'bring about',
  'account for',
  'stem from',
  'cope with',
  'rely on',
  'result in',
  'lead to',
  'contribute to',
  'prior to',
  'in terms of',
  'as a result of',
  'in addition to',
  'with regard to',
  'with respect to',
  'on behalf of',
  'take advantage of',
  'make sense of',
  'fall short of',
  'take for granted',
  'in light of',
  'by no means',
  'to a large extent',
  'to some extent',
  'more often than not',
  'far from',
  'cut back on',
  'phase out',
  'narrow down',
  'put forward',
  'carry out',
  'point out',
  'figure out',
  'turn out',
  'break down',
  'hold back',
  'stand out',
  'set aside',
  'draw on',
  'hinge on',
  'boil down to',
  'give way to',
  'catch up with',
  'live up to',
  'over the past',
  'from time to time',
  'at stake',
  'in vain',
  'out of reach'
]);

export const DISCOURSE_MARKER_GROUPS = Object.freeze({
  contrast: Object.freeze([
    'on the other hand',
    'in contrast',
    'by contrast',
    'even though',
    'in spite of',
    'nevertheless',
    'nonetheless',
    'however',
    'whereas',
    'although',
    'despite',
    'conversely',
    'instead',
    'yet'
  ]),
  cause: Object.freeze([
    'as a consequence',
    'as a result',
    'consequently',
    'therefore',
    'because of',
    'owing to',
    'due to',
    'hence',
    'thus'
  ]),
  elaborate: Object.freeze([
    'in other words',
    'that is to say',
    'for instance',
    'for example',
    'in addition',
    'furthermore',
    'moreover',
    'specifically',
    'ultimately',
    'overall'
  ])
});

function escapeRegExp(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizePhrase(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Pure text scanner returning non-overlapping spans for MWE chunks & discourse markers.
 * Works identically in Node tests and browser TreeWalker highlighting.
 */
export function scanReadingTextLens(text, options = {}) {
  const src = String(text || '');
  if (!src.trim()) {
    return {
      mweSpans: [],
      discourseSpans: { contrast: [], cause: [], elaborate: [] },
      summary: { chunksSpotted: 0, pivotsSpotted: 0, byGroup: { contrast: 0, cause: 0, elaborate: 0 } }
    };
  }

  const customPhrases = Array.isArray(options.customPhrases) ? options.customPhrases : [];
  const mergedMwe = [];
  const seenMwe = new Set();
  for (const p of [...customPhrases, ...CURATED_MWE_CHUNKS]) {
    const norm = normalizePhrase(p);
    if (!norm || !norm.includes(' ') || norm.length < 5 || seenMwe.has(norm)) continue;
    seenMwe.add(norm);
    mergedMwe.push(norm);
  }
  // Longest phrases first so multiword matches win over sub-phrases
  mergedMwe.sort((a, b) => b.length - a.length);

  const occupied = [];
  const isOverlapping = (start, end) => occupied.some((o) => start < o.end && end > o.start);
  const reserve = (start, end) => occupied.push({ start, end });

  const discourseSpans = { contrast: [], cause: [], elaborate: [] };
  for (const groupName of ['contrast', 'cause', 'elaborate']) {
    const phrases = DISCOURSE_MARKER_GROUPS[groupName].slice().sort((a, b) => b.length - a.length);
    for (const marker of phrases) {
      const rx = new RegExp(`\\b${escapeRegExp(marker)}\\b`, 'gi');
      let m;
      while ((m = rx.exec(src)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        if (isOverlapping(start, end)) continue;
        // Guard "yet" mid-clause false positives (e.g. "not yet"): only highlight capitalized or post-comma/semicolon "yet"
        if (marker === 'yet') {
          const prevChar = src.slice(Math.max(0, start - 2), start);
          const isPivotYet = start === 0 || /[,;.]\s*$/.test(prevChar) || m[0][0] === 'Y';
          if (!isPivotYet) continue;
        }
        reserve(start, end);
        discourseSpans[groupName].push({ start, end, text: m[0], marker, group: groupName });
      }
    }
    discourseSpans[groupName].sort((a, b) => a.start - b.start);
  }

  const mweSpans = [];
  for (const chunk of mergedMwe) {
    const rx = new RegExp(`\\b${escapeRegExp(chunk)}\\b`, 'gi');
    let m;
    while ((m = rx.exec(src)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (isOverlapping(start, end)) continue;
      reserve(start, end);
      mweSpans.push({ start, end, text: m[0], phrase: chunk });
    }
  }
  mweSpans.sort((a, b) => a.start - b.start);

  const byGroup = {
    contrast: discourseSpans.contrast.length,
    cause: discourseSpans.cause.length,
    elaborate: discourseSpans.elaborate.length
  };
  const pivotsSpotted = byGroup.contrast + byGroup.cause + byGroup.elaborate;

  return {
    mweSpans,
    discourseSpans,
    summary: {
      chunksSpotted: mweSpans.length,
      pivotsSpotted,
      byGroup
    }
  };
}

/**
 * Compute FSRS-6 retrievability R(t, S) using default decay w20 = 0.1542.
 * Returns null if card has no valid stability.
 */
export function estimateWordRetrievability(card, nowMs = Date.now()) {
  if (!card || typeof card !== 'object') return null;
  const s = Number(card.s ?? card.stability ?? card.S ?? 0);
  if (!Number.isFinite(s) || s <= 0) return null;
  const lastTs = card.lastReviewAt || card.lastReviewedAt || card.updatedAt || null;
  let elapsedDays = 0;
  if (lastTs) {
    const t0 = typeof lastTs === 'number' ? lastTs : Date.parse(String(lastTs));
    if (Number.isFinite(t0)) {
      elapsedDays = Math.max(0, (nowMs - t0) / 86400000);
    }
  }
  const w20 = 0.1542;
  const factor = Math.pow(0.9, -1 / w20) - 1;
  const r = Math.pow(1 + factor * (elapsedDays / s), -w20);
  return Number(Math.max(0, Math.min(1, r)).toFixed(3));
}

/**
 * Classify a reading word into FSRS-driven Fade-to-Clean gloss tiers:
 * - 'clean'  (R >= 0.90 or mastered whitelist): zero inline gloss clutter
 * - 'peek'   (0.75 <= R < 0.90): ghosted tap-to-peek interactional cue
 * - 'active' (R < 0.75 or unseen/lapsed): visible concise inline gloss
 */
export function classifyReadingWordTier(word, fsrsState = {}, masteredVocabWords = [], nowMs = Date.now()) {
  const key = String(word || '').toLowerCase().trim();
  if (!key) return { tier: 'active', retrievability: null, reason: 'empty' };

  const masteredSet = Array.isArray(masteredVocabWords)
    ? new Set(masteredVocabWords.map((w) => String(w || '').toLowerCase().trim()))
    : new Set(Object.keys(masteredVocabWords || {}).map((w) => String(w || '').toLowerCase().trim()));

  if (masteredSet.has(key)) {
    return { tier: 'clean', retrievability: 1.0, reason: 'mastered_whitelist' };
  }

  const card = (fsrsState && (fsrsState[key] || fsrsState[word])) || null;
  if (!card) {
    return { tier: 'active', retrievability: null, reason: 'unseen' };
  }

  const r = estimateWordRetrievability(card, nowMs);
  if (r === null) {
    return { tier: 'active', retrievability: null, reason: 'no_stability' };
  }

  const lapses = Number(card.lapses || 0);
  const s = Number(card.s ?? card.stability ?? card.S ?? 0);

  if (r >= 0.90 && s >= 7 && lapses < 2) {
    return { tier: 'clean', retrievability: r, reason: 'high_retrievability' };
  }
  if (r >= 0.75 && s >= 2) {
    return { tier: 'peek', retrievability: r, reason: 'consolidating_peek' };
  }
  return { tier: 'active', retrievability: r, reason: 'fragile_active' };
}

/**
 * Extract multi-word custom phrases from user's active Stream A queue & reading marks.
 */
export function extractCustomMwePhrases(streamAQueue = [], readingMarks = []) {
  const out = [];
  const seen = new Set();
  const pushIfMultiWord = (raw) => {
    const norm = normalizePhrase(raw);
    if (!norm || !norm.includes(' ')) return;
    const words = norm.split(' ').filter(Boolean);
    if (words.length < 2 || words.length > 5) return;
    if (seen.has(norm)) return;
    seen.add(norm);
    out.push(norm);
  };
  (Array.isArray(streamAQueue) ? streamAQueue : []).forEach((item) => {
    pushIfMultiWord(item?.expression || item?.target || item?.word || '');
  });
  (Array.isArray(readingMarks) ? readingMarks : []).forEach((mk) => {
    pushIfMultiWord(mk?.word || mk?.text || '');
  });
  return out;
}

const HIGHLIGHT_NAMES = ['yd-mwe-chunk', 'yd-dm-contrast', 'yd-dm-cause', 'yd-dm-elaborate'];

export function clearReadingChunkHighlights(cssObj = globalThis?.CSS) {
  try {
    if (!cssObj || !cssObj.highlights) return false;
    HIGHLIGHT_NAMES.forEach((name) => cssObj.highlights.delete(name));
    return true;
  } catch {
    return false;
  }
}

/**
 * Zero-DOM-Mutation CSS Custom Highlight API applicator for `.reading-paragraph` elements.
 * Never wraps text in <span>, preserving double-tap offsets, scroll progress, and native selection.
 */
export function applyReadingChunkHighlights(containerEl, options = {}) {
  const customPhrases = Array.isArray(options.customPhrases) ? options.customPhrases : [];
  const enabled = options.enabled !== false;
  const cssObj = options.cssObj || globalThis?.CSS;
  const HighlightCtor = options.HighlightCtor || globalThis?.Highlight;

  if (!enabled || !containerEl) {
    clearReadingChunkHighlights(cssObj);
    return {
      applied: false,
      supported: Boolean(cssObj && cssObj.highlights && typeof HighlightCtor === 'function'),
      chunksSpotted: 0,
      pivotsSpotted: 0,
      byGroup: { contrast: 0, cause: 0, elaborate: 0 }
    };
  }

  const paraEls = typeof containerEl.querySelectorAll === 'function'
    ? Array.from(containerEl.querySelectorAll('.reading-paragraph'))
    : [];

  const buckets = {
    'yd-mwe-chunk': [],
    'yd-dm-contrast': [],
    'yd-dm-cause': [],
    'yd-dm-elaborate': []
  };
  let chunksSpotted = 0;
  let pivotsSpotted = 0;
  const byGroup = { contrast: 0, cause: 0, elaborate: 0 };

  const supported = Boolean(
    cssObj &&
    cssObj.highlights &&
    typeof HighlightCtor === 'function' &&
    typeof document !== 'undefined' &&
    typeof document.createTreeWalker === 'function' &&
    typeof document.createRange === 'function'
  );

  for (const para of paraEls) {
    if (!supported) {
      const scan = scanReadingTextLens(para.textContent || '', { customPhrases });
      chunksSpotted += scan.summary.chunksSpotted;
      pivotsSpotted += scan.summary.pivotsSpotted;
      byGroup.contrast += scan.summary.byGroup.contrast;
      byGroup.cause += scan.summary.byGroup.cause;
      byGroup.elaborate += scan.summary.byGroup.elaborate;
      continue;
    }

    const walker = document.createTreeWalker(para, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (parent && parent.closest('.reading-inline-gloss')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let textNode;
    while ((textNode = walker.nextNode())) {
      const scan = scanReadingTextLens(textNode.nodeValue, { customPhrases });
      chunksSpotted += scan.summary.chunksSpotted;
      pivotsSpotted += scan.summary.pivotsSpotted;
      byGroup.contrast += scan.summary.byGroup.contrast;
      byGroup.cause += scan.summary.byGroup.cause;
      byGroup.elaborate += scan.summary.byGroup.elaborate;

      for (const sp of scan.mweSpans) {
        const range = document.createRange();
        range.setStart(textNode, sp.start);
        range.setEnd(textNode, sp.end);
        buckets['yd-mwe-chunk'].push(range);
      }
      for (const grp of ['contrast', 'cause', 'elaborate']) {
        const key = `yd-dm-${grp}`;
        for (const sp of scan.discourseSpans[grp]) {
          const range = document.createRange();
          range.setStart(textNode, sp.start);
          range.setEnd(textNode, sp.end);
          buckets[key].push(range);
        }
      }
    }
  }

  if (supported) {
    try {
      for (const name of HIGHLIGHT_NAMES) {
        if (buckets[name].length) {
          cssObj.highlights.set(name, new HighlightCtor(...buckets[name]));
        } else {
          cssObj.highlights.delete(name);
        }
      }
    } catch {
      clearReadingChunkHighlights(cssObj);
    }
  }

  return {
    applied: supported,
    supported,
    chunksSpotted,
    pivotsSpotted,
    byGroup
  };
}

export function summarizeReadingLensEvidence(stats = null) {
  if (!stats || typeof stats !== 'object') return null;
  const chunks = Number(stats.chunksSpotted || 0);
  const pivots = Number(stats.pivotsSpotted || 0);
  const active = Number(stats.tierCounts?.active || 0);
  const peek = Number(stats.tierCounts?.peek || 0);
  const clean = Number(stats.tierCounts?.clean || 0);
  if (chunks === 0 && pivots === 0 && active === 0 && peek === 0 && clean === 0) return null;
  return {
    chunksSpotted: chunks,
    pivotsSpotted: pivots,
    byGroup: {
      contrast: Number(stats.byGroup?.contrast || 0),
      cause: Number(stats.byGroup?.cause || 0),
      elaborate: Number(stats.byGroup?.elaborate || 0)
    },
    fadeToCleanTiers: { active, peek, clean }
  };
}
