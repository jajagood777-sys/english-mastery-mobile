// YanDao v22.13.0 — LECTOR Anti-Interference Interleaver, Fatigue Cool-Down & Hypercorrection Guard
// Pure ESM, zero external dependencies, 0 CJK in UI strings.

export const KNOWN_CONFUSABLE_CLUSTERS = Object.freeze([
  ['parallel', 'benchmark'],
  ['impend', 'impede', 'implicate'],
  ['revert', 'invert', 'reverse', 'avert'],
  ['reform', 'conform', 'inform', 'deform'],
  ['meadow', 'tributary'],
  ['concede', 'exceed', 'proceed', 'precede'],
  ['elicit', 'illicit'],
  ['affect', 'effect'],
  ['complement', 'compliment'],
  ['adopt', 'adapt', 'adept'],
  ['discrete', 'discreet'],
  ['council', 'counsel'],
  ['principal', 'principle'],
  ['stationary', 'stationery'],
  ['emigrate', 'immigrate', 'migrate'],
  ['prescribe', 'proscribe'],
  ['allude', 'elude', 'delude'],
  ['censure', 'censor'],
  ['appraise', 'apprise'],
  ['disinterested', 'uninterested'],
  ['flaunt', 'flout'],
  ['mitigate', 'militate'],
  ['prospective', 'perspective', 'respective'],
  ['statutory', 'stationary'],
  ['acquaint', 'acquit', 'acquire'],
  ['condense', 'dense', 'dispense'],
  ['turnover', 'takeover', 'overturn'],
  ['agitation', 'aggravation'],
  ['deduction', 'induction', 'reduction'],
  ['sedate', 'sedentary']
]);

const CLUSTER_LOOKUP = new Map();
for (const group of KNOWN_CONFUSABLE_CLUSTERS) {
  for (const raw of group) {
    const k = String(raw).toLowerCase().trim();
    if (!CLUSTER_LOOKUP.has(k)) CLUSTER_LOOKUP.set(k, new Set());
    for (const peer of group) {
      const p = String(peer).toLowerCase().trim();
      if (p !== k) CLUSTER_LOOKUP.get(k).add(p);
    }
  }
}

export function normalizeTerm(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z'\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = new Array(n + 1);
  let curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n];
}

function bigramSet(str) {
  const s = `^${str}$`;
  const out = new Set();
  for (let i = 0; i < s.length - 1; i++) {
    out.add(s.slice(i, i + 2));
  }
  return out;
}

export function areKnownConfusables(wordA, wordB) {
  const a = normalizeTerm(wordA);
  const b = normalizeTerm(wordB);
  if (!a || !b || a === b) return false;
  return Boolean(CLUSTER_LOOKUP.get(a)?.has(b));
}

export function computeLexicalSimilarity(wordA, wordB) {
  const a = normalizeTerm(wordA);
  const b = normalizeTerm(wordB);
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  const editSim = maxLen ? Math.max(0, 1 - levenshteinDistance(a, b) / maxLen) : 0;
  const setA = bigramSet(a);
  const setB = bigramSet(b);
  let inter = 0;
  for (const bg of setA) {
    if (setB.has(bg)) inter++;
  }
  const union = setA.size + setB.size - inter;
  const jaccard = union > 0 ? inter / union : 0;
  let sim = Number((0.55 * editSim + 0.45 * jaccard).toFixed(4));
  if (areKnownConfusables(a, b)) {
    sim = Math.max(sim, 0.78);
  }
  return Math.min(1, Math.max(0, sim));
}

function pairKey(a, b) {
  const na = normalizeTerm(a);
  const nb = normalizeTerm(b);
  return na <= nb ? `${na}||${nb}` : `${nb}||${na}`;
}

export function interleaveQueueAntiInterference(ids, options = {}) {
  const list = Array.isArray(ids) ? ids.slice() : [];
  if (list.length <= 2) {
    return { orderedIds: list, reorderedCount: 0, separatedPairs: [] };
  }
  const itemMap = options.itemMap instanceof Map
    ? options.itemMap
    : new Map(Object.entries(options.itemMap || {}));
  const recentWindow = Math.max(2, Math.min(8, Number(options.recentWindow) || 5));
  const lambda = Number.isFinite(Number(options.lambda)) ? Number(options.lambda) : 0.48;
  const coLapsePairs = options.coLapsePairs || {};
  const recentTerms = Array.isArray(options.recentTerms)
    ? options.recentTerms.map(normalizeTerm).filter(Boolean).slice(-recentWindow)
    : [];

  const termFor = (id) => {
    const item = itemMap.get(id);
    if (!item) return normalizeTerm(id);
    return normalizeTerm(item.target || item.word || item.text || id);
  };

  const remaining = list.map((id, idx) => ({
    id,
    origIdx: idx,
    term: termFor(id),
    basePriority: 1 - (idx / Math.max(1, list.length)) * 0.35
  }));

  const ordered = [];
  const windowTerms = recentTerms.slice();
  const separatedPairs = [];
  let reorderedCount = 0;

  while (remaining.length) {
    let bestPos = 0;
    let bestScore = -Infinity;
    const lookahead = Math.min(remaining.length, 10);

    for (let i = 0; i < lookahead; i++) {
      const cand = remaining[i];
      let maxSim = 0;
      let maxPeer = '';
      let coPenalty = 0;
      for (const prevTerm of windowTerms) {
        if (!prevTerm || !cand.term) continue;
        const sim = computeLexicalSimilarity(cand.term, prevTerm);
        if (sim > maxSim) {
          maxSim = sim;
          maxPeer = prevTerm;
        }
        const coCount = Number(coLapsePairs[pairKey(cand.term, prevTerm)] || 0);
        if (coCount > 0) {
          coPenalty = Math.max(coPenalty, Math.min(0.4, coCount * 0.12));
        }
      }
      const score = cand.basePriority - lambda * maxSim - coPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestPos = i;
      }
      if (i === 0 && maxSim >= 0.45 && lookahead > 1) {
        cand._blockedBy = { peer: maxPeer, sim: maxSim };
      }
    }

    const chosen = remaining.splice(bestPos, 1)[0];
    if (bestPos > 0) {
      reorderedCount++;
      const deferred = remaining[0];
      if (deferred?._blockedBy) {
        separatedPairs.push({
          a: deferred.term,
          b: deferred._blockedBy.peer,
          similarity: Number(deferred._blockedBy.sim.toFixed(2))
        });
      }
    }
    ordered.push(chosen.id);
    if (chosen.term) {
      windowTerms.push(chosen.term);
      if (windowTerms.length > recentWindow) windowTerms.shift();
    }
  }

  return { orderedIds: ordered, reorderedCount, separatedPairs };
}

export function findConfusableRescueSibling(item, pool = [], fsrsState = {}) {
  if (!item) return null;
  const rawTerm = String(item.target || item.word || '').toLowerCase().trim();
  const term = normalizeTerm(rawTerm);
  if (!term) return null;

  const fsrsCard = fsrsState?.[rawTerm] || fsrsState?.[term] || null;
  const lapses = Number(fsrsCard?.lapses ?? item.errorCount ?? 0);
  const difficulty = Number(fsrsCard?.difficulty ?? fsrsCard?.d ?? 0);
  const isAtRisk = lapses >= 2 || difficulty >= 8.0 || item.status === 'N';
  if (!isAtRisk) return null;

  const explicitPeers = Array.isArray(item.confusableWith)
    ? item.confusableWith
    : (typeof item.confusableWith === 'string' && item.confusableWith.trim() ? [item.confusableWith] : []);

  for (const rawPeer of explicitPeers) {
    const peer = normalizeTerm(rawPeer);
    if (peer && peer !== term) {
      return {
        target: term,
        sibling: peer,
        similarity: Math.max(0.75, computeLexicalSimilarity(term, peer)),
        clusterMatch: true,
        cue: `Contrast "${term}" vs "${peer}" before locking in.`
      };
    }
  }

  const clusterPeers = CLUSTER_LOOKUP.get(term);
  if (clusterPeers && clusterPeers.size) {
    const poolSet = new Set(
      (Array.isArray(pool) ? pool : [])
        .map((x) => normalizeTerm(x?.target || x?.word || x))
        .filter(Boolean)
    );
    const inPoolPeer = [...clusterPeers].find((p) => poolSet.has(p));
    const chosenPeer = inPoolPeer || [...clusterPeers][0];
    return {
      target: term,
      sibling: chosenPeer,
      similarity: computeLexicalSimilarity(term, chosenPeer),
      clusterMatch: true,
      cue: `Watch the look-alike trap: "${term}" vs "${chosenPeer}".`
    };
  }

  let bestPeer = null;
  let bestSim = 0;
  for (const cand of Array.isArray(pool) ? pool : []) {
    const cTerm = normalizeTerm(cand?.target || cand?.word || cand);
    if (!cTerm || cTerm === term) continue;
    const sim = computeLexicalSimilarity(term, cTerm);
    if (sim >= 0.48 && sim > bestSim) {
      bestSim = sim;
      bestPeer = cTerm;
    }
  }

  if (!bestPeer) return null;
  return {
    target: term,
    sibling: bestPeer,
    similarity: Number(bestSim.toFixed(2)),
    clusterMatch: false,
    cue: `Separate "${term}" from similar-looking "${bestPeer}".`
  };
}

function median(values) {
  if (!values.length) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function evaluateSessionFatigue({
  latenciesMs = [],
  outcomes = [],
  baselineMs = 3600,
  remainingCount = 0
} = {}) {
  const cleanLatencies = (Array.isArray(latenciesMs) ? latenciesMs : [])
    .map((n) => Number(n))
    .filter((n) => Number.isFinite(n) && n >= 250 && n <= 60000);
  const recentLatencies = cleanLatencies.slice(-8);
  const rollingMedianMs = recentLatencies.length ? median(recentLatencies) : 0;

  const cleanOutcomes = (Array.isArray(outcomes) ? outcomes : []).slice(-6);
  const goodCount = cleanOutcomes.filter((o) => o === 'K' || o === true || o === 'pass').length;
  const rollingAccuracy = cleanOutcomes.length ? Number((goodCount / cleanOutcomes.length).toFixed(2)) : 1;

  let consecutiveMisses = 0;
  for (let i = cleanOutcomes.length - 1; i >= 0; i--) {
    const o = cleanOutcomes[i];
    if (o === 'N' || o === false || o === 'miss') consecutiveMisses++;
    else break;
  }

  const safeBaseline = Math.max(1200, Number(baselineMs) || 3600);
  const latencyRatio = rollingMedianMs ? Number((rollingMedianMs / safeBaseline).toFixed(2)) : 1;

  const latencyFatigue = recentLatencies.length >= 4 && cleanOutcomes.length >= 4 && latencyRatio >= 1.35 && rollingAccuracy < 0.70;
  const streakFatigue = cleanOutcomes.length >= 4 && consecutiveMisses >= 3;
  const isFatigued = Boolean(latencyFatigue || streakFatigue);

  let reason = 'steady';
  if (streakFatigue) reason = 'consecutive_misses';
  else if (latencyFatigue) reason = 'slow_latency_low_accuracy';

  return {
    isFatigued,
    rollingMedianMs,
    baselineMs: safeBaseline,
    latencyRatio,
    rollingAccuracy,
    consecutiveMisses,
    recommendedCap: Math.min(5, Math.max(0, Number(remainingCount) || 0)),
    suggestedDr: isFatigued ? 0.85 : 0.90,
    intervalMultiplier: isFatigued ? 1.906 : 1.0,
    reason
  };
}

export function applyFatigueWindDown(queueIds, currentIndex = 0, itemMap = new Map(), fsrsState = {}, cap = 5) {
  const list = Array.isArray(queueIds) ? queueIds.slice() : [];
  const idx = Math.max(0, Math.min(list.length, Number(currentIndex) || 0));
  const donePart = list.slice(0, idx);
  const rest = list.slice(idx);
  const safeCap = Math.max(1, Math.min(10, Number(cap) || 5));

  if (rest.length <= safeCap) {
    return { nextQueue: list, trimmedCount: 0, deferredCount: 0 };
  }

  const map = itemMap instanceof Map ? itemMap : new Map(Object.entries(itemMap || {}));
  const difficultyOf = (id) => {
    const item = map.get(id);
    const rawKey = String(item?.target || item?.word || '').toLowerCase().trim();
    const key = normalizeTerm(rawKey);
    const card = (rawKey && fsrsState?.[rawKey]) || (key && fsrsState?.[key]) || null;
    return Number(card?.difficulty ?? card?.d ?? card?.D ?? (item?.status === 'N' ? 7.5 : 5.0));
  };

  const ranked = rest
    .map((id, pos) => ({ id, pos, diff: difficultyOf(id) }))
    .sort((a, b) => {
      const aHeavy = a.diff >= 8.0 ? 1 : 0;
      const bHeavy = b.diff >= 8.0 ? 1 : 0;
      if (aHeavy !== bHeavy) return aHeavy - bHeavy;
      return a.pos - b.pos;
    });

  const kept = ranked.slice(0, safeCap).map((x) => x.id);
  const deferredCount = rest.length - kept.length;

  return {
    nextQueue: [...donePart, ...kept],
    trimmedCount: deferredCount,
    deferredCount
  };
}

export function evaluateHypercorrectionTrap({
  latencyMs = 0,
  priorStability = 0,
  priorStreak = 0,
  outcome = 'N',
  confidence = null
} = {}) {
  const isMiss = outcome === 'N' || outcome === false || outcome === 'miss';
  if (!isMiss) {
    return { isTrap: false, dampedStability: Number(priorStability) || 0, damperFactor: 1.0, reason: 'not_a_miss' };
  }
  const fastHighConf = Number(latencyMs) > 0 && Number(latencyMs) <= 2400 && (Number(priorStability) >= 1.5 || Number(priorStreak) >= 1);
  const explicitHighConf = confidence === 'high';
  const isTrap = Boolean(fastHighConf || explicitHighConf);
  const damperFactor = isTrap ? 0.75 : 1.0;
  const baseS = Math.max(0.25, Number(priorStability) || 0.5);
  const dampedStability = isTrap ? Math.max(0.25, Number((baseS * damperFactor).toFixed(2))) : baseS;
  return {
    isTrap,
    dampedStability,
    damperFactor,
    reason: explicitHighConf ? 'high_confidence_miss' : fastHighConf ? 'fast_confident_relapse' : 'normal_miss'
  };
}

export function summarizeAdaptivePacingEvidence(events = {}) {
  const interleaveSwaps = Math.max(0, Number(events?.interleaveSwaps) || 0);
  const separatedPairs = Array.isArray(events?.separatedPairs) ? events.separatedPairs.slice(0, 12) : [];
  const fatigueTriggers = Math.max(0, Number(events?.fatigueTriggers) || 0);
  const windDownActivated = Boolean(events?.windDownActivated);
  const windDownDeferred = Math.max(0, Number(events?.windDownDeferred) || 0);
  const hypercorrectionTraps = Array.isArray(events?.hypercorrectionTraps) ? events.hypercorrectionTraps.slice(0, 20) : [];
  const rescuePairsShown = Math.max(0, Number(events?.rescuePairsShown) || 0);

  return {
    interleave_swaps: interleaveSwaps,
    separated_pairs_count: separatedPairs.length,
    separated_pairs: separatedPairs,
    fatigue_triggers: fatigueTriggers,
    wind_down_activated: windDownActivated,
    wind_down_deferred_items: windDownDeferred,
    hypercorrection_trap_count: hypercorrectionTraps.length,
    hypercorrection_traps: hypercorrectionTraps,
    rescue_pairs_shown: rescuePairsShown
  };
}
