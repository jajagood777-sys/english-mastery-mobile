// p2-active-retrieval.mjs — YanDao v22.5.1 (Wave 2 · Track 8)
// Pure-ESM Active Retrieval module:
//   1. 3-rung progressive hint ladder (collocation-frame -> partial-word -> full reveal) with FSRS grade ceiling
//   2. Stability-gated difficulty escalation (S < 3, 3 <= S < 14, S >= 14)
//   3. 2-step post-error micro-remediation (intact echo + transient 3-card lag re-quiz, zero duplicate FSRS log)

function clean(v) {
  return String(v ?? '').replace(/\s+/g, ' ').trim();
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Build a 3-rung progressive hint ladder for a target word:
 *   tier 0: no hint
 *   tier 1: collocation / context frame (target masked in example_en or collocation cue)
 *   tier 2: partial-word cue (leading ~half letters + blanks + length)
 *   tier 3: full reveal (target word + concise English sense)
 */
export function buildProgressiveHintLadder(word, { exampleEn = '', senseEn = '', collocation = '' } = {}) {
  const target = clean(word);
  const ex = clean(exampleEn);
  const sense = clean(senseEn);
  const coll = clean(collocation);

  let rung1 = coll ? `Collocation frame: ${coll}` : 'Context frame: recall the word that fits the sentence slot.';
  if (ex && target) {
    const rx = new RegExp(`\\b${escapeRegExp(target)}[a-z]*\\b`, 'gi');
    const masked = rx.test(ex) ? ex.replace(rx, '_____') : `${ex} (_____)`;
    rung1 = coll ? `${coll} · ${masked}` : masked;
  }

  const keepLen = Math.max(1, Math.min(target.length - 1, Math.ceil(target.length * 0.45)));
  const blanks = '_'.repeat(Math.max(1, target.length - keepLen));
  const rung2 = target ? `${target.slice(0, keepLen)}${blanks} (${target.length} letters)` : '';

  const rung3 = target ? (sense ? `${target} — ${sense}` : target) : sense;

  return Object.freeze({
    word: target,
    rungs: Object.freeze([
      Object.freeze({ tier: 0, kind: 'none', text: '', maxFsrsRating: 4, disablesEasy: false, forcesAgain: false }),
      Object.freeze({ tier: 1, kind: 'collocation_frame', text: rung1, maxFsrsRating: 3, disablesEasy: true, forcesAgain: false }),
      Object.freeze({ tier: 2, kind: 'partial_word', text: rung2, maxFsrsRating: 3, disablesEasy: true, forcesAgain: false }),
      Object.freeze({ tier: 3, kind: 'full_reveal', text: rung3, maxFsrsRating: 1, disablesEasy: true, forcesAgain: true }),
    ]),
  });
}

/**
 * Enforce the FSRS-6 grade ceiling for a progressive hint tier:
 *   tier 0: unchanged (1..4)
 *   tier 1-2: disables Easy (caps 4 -> 3)
 *   tier 3: forces Again (1)
 */
export function applyHintLadderFsrsCeiling(baseRating, hintTier = 0) {
  const r = Math.max(1, Math.min(4, Math.round(Number(baseRating) || 3)));
  const tier = Math.max(0, Math.min(3, Math.round(Number(hintTier) || 0)));
  if (tier >= 3) {
    return { rating: 1, capped: r !== 1, disablesEasy: true, forcesAgain: true, hintTier: 3 };
  }
  if (tier >= 1) {
    const cappedRating = Math.min(r, 3);
    return { rating: cappedRating, capped: cappedRating !== r, disablesEasy: true, forcesAgain: false, hintTier: tier };
  }
  return { rating: r, capped: false, disablesEasy: false, forcesAgain: false, hintTier: 0 };
}

/**
 * Stability-gated difficulty escalation (Track 8):
 *   S < 3       -> recognition_scaffold (word bank + contextual cue)
 *   3 <= S < 14 -> partial_cloze (C-test / partial-word active recall)
 *   S >= 14     -> free_production (unassisted active recall / sentence production)
 */
export function selectRetrievalDifficultyByStability(stabilityDays = 0) {
  const s = Math.max(0, Number(stabilityDays) || 0);
  if (s < 3) {
    return Object.freeze({
      tier: 1,
      stage: 'recognition_scaffold',
      label: 'Stage 1 · Scaffolded Recognition (S < 3d)',
      allowWordBank: true,
      requireFreeOutput: false,
    });
  }
  if (s < 14) {
    return Object.freeze({
      tier: 2,
      stage: 'partial_cloze',
      label: 'Stage 2 · Partial Cloze Recall (3–14d)',
      allowWordBank: false,
      requireFreeOutput: false,
    });
  }
  return Object.freeze({
    tier: 3,
    stage: 'free_production',
    label: 'Stage 3 · Free Active Production (S ≥ 14d)',
    allowWordBank: false,
    requireFreeOutput: true,
  });
}

/**
 * 2-step post-error micro-remediation:
 *   Step 1: intact_echo (word + full natural example_en)
 *   Step 2: transient 3-card lag re-quiz marked `transientRemediation: true, skipFsrsLog: true`
 *           so it NEVER writes a duplicate FSRS review log entry.
 */
export function createPostErrorRemediation(task = {}, { lagCards = 3 } = {}) {
  const t = task && typeof task === 'object' ? task : {};
  const target = clean(t.target || t.word || '');
  const exampleEn = clean(t.archivedExample || t.exampleEn || t.example_en || '');
  const baseId = clean(t.id || target || 'item');
  const safeLag = Math.max(1, Math.min(6, Math.round(Number(lagCards) || 3)));

  return {
    step1IntactEcho: {
      target,
      exampleEn,
      audioSegments: [target, exampleEn].filter(Boolean),
    },
    step2LagRequiz: {
      ...t,
      id: `${baseId}:remediate`,
      remediationOf: baseId,
      target,
      transientRemediation: true,
      skipFsrsLog: true,
      countsAsMasteryK: false,
      lagCards: safeLag,
    },
  };
}

/**
 * Insert a transient remediation card `lag` positions after `currentIndex` without duplicating
 * an already-queued remediation for the same `remediationOf` item.
 */
export function insertRemediationAtLag(queue = [], currentIndex = 0, remediationItem = null, lag = 3) {
  const list = Array.isArray(queue) ? [...queue] : [];
  if (!remediationItem || typeof remediationItem !== 'object') return list;
  const key = clean(remediationItem.remediationOf || remediationItem.id);
  if (key && list.some((it, idx) => idx > currentIndex && it?.transientRemediation && clean(it.remediationOf || it.id) === key)) {
    return list;
  }
  const safeIdx = Math.max(0, Math.min(list.length, Math.round(Number(currentIndex) || 0)));
  const insertPos = Math.min(list.length, safeIdx + Math.max(1, Math.round(Number(lag) || 3)) + 1);
  list.splice(insertPos, 0, remediationItem);
  return list;
}

/**
 * Guard: transient micro-remediation attempts must NEVER emit duplicate FSRS review logs.
 */
export function shouldLogRemediationToFsrs(attemptOrTask = null) {
  if (!attemptOrTask || typeof attemptOrTask !== 'object') return true;
  if (attemptOrTask.transientRemediation || attemptOrTask.skipFsrsLog) return false;
  return true;
}
