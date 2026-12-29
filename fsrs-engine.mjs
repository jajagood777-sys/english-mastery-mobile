export function bjtDateKey(ms = Date.now()) {
  const n = Number(ms);
  const safe = Number.isFinite(n) ? n : Date.now();
  return new Date(safe + 8 * 3600000).toISOString().slice(0, 10);
}

// YanDao v22.4.1 — Official 21-Parameter FSRS-6 Engine (ts-fsrs / Open Spaced Repetition aligned, Zero Dependencies)

export const FSRS_DEFAULTS = {
  desiredRetention: 0.90,
  minRetentionFloor: 0.80,
  maxRetentionCap: 0.93,
  lowEnergyRetention: 0.85,
  leechLapseThreshold: 4,
  threeDayCriterion: 3,
  engine: 'official-fsrs6-21p-ts-fsrs-aligned',
  // Official Open Spaced Repetition FSRS-6 21 default parameters (identical to fsrs-rs-python / py-fsrs / ts-fsrs)
  w: [
    0.212, 1.2931, 2.3065, 8.2956,
    6.4133, 0.8334, 3.0194, 0.001,
    1.8722, 0.1666, 0.796, 1.4835,
    0.0614, 0.2629, 1.6483, 0.6014,
    1.8729, 0.5425, 0.0912, 0.0658,
    0.1542
  ]
};

function fsrs6Factor(decay = FSRS_DEFAULTS.w[20]) {
  const d = Number.isFinite(Number(decay)) && Number(decay) > 0 ? Number(decay) : 0.1542;
  return Math.pow(0.9, -1 / d) - 1;
}

export function clampDesiredRetention(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return FSRS_DEFAULTS.desiredRetention;
  return Math.max(FSRS_DEFAULTS.minRetentionFloor, Math.min(FSRS_DEFAULTS.maxRetentionCap, Math.round(n * 100) / 100));
}

export function createFsrsCard(nowMs = Date.now()) {
  return {
    d: 5.0,
    s: 0.0,
    reps: 0,
    lapses: 0,
    consecutiveMisses: 0,
    distinctCorrectDays: [],
    reviewLog: [],
    lastReviewMs: null,
    dueMs: nowMs,
    suspended: false,
    leech: false,
    engine: FSRS_DEFAULTS.engine
  };
}

export function computeRetrievability(stabilityDays, elapsedDays, decay = FSRS_DEFAULTS.w[20]) {
  const s = Math.max(0.05, Number(stabilityDays) || 0.05);
  const t = Math.max(0, Number(elapsedDays) || 0);
  if (t <= 0) return 1.0;
  const d = Number.isFinite(Number(decay)) && Number(decay) > 0 ? Number(decay) : 0.1542;
  const factor = fsrs6Factor(d);
  // Official FSRS-6 trainable-decay power-law forgetting curve: R(t,S) = (1 + factor * t / S)^(-w20)
  return Math.pow(1 + factor * (t / s), -d);
}

export function mapBehaviorToFsrsRating({ correct, usedHint = false, rtMs = 3000 }) {
  if (!correct) return 1; // Again
  if (usedHint || rtMs > 18000) return 2; // Hard (allow realistic 18s sentence-reading window)
  if (rtMs > 0 && rtMs <= 3500) return 4; // Easy
  return 3; // Good
}

export function nextIntervalDays(stabilityDays, desiredRetention = FSRS_DEFAULTS.desiredRetention, decay = FSRS_DEFAULTS.w[20]) {
  const r = clampDesiredRetention(desiredRetention);
  const s = Math.max(0.1, Number(stabilityDays) || 0.1);
  const d = Number.isFinite(Number(decay)) && Number(decay) > 0 ? Number(decay) : 0.1542;
  const factor = fsrs6Factor(d);
  const raw = (s / factor) * (Math.pow(r, -1 / d) - 1);
  return Math.max(1, Math.round(raw));
}

function deterministicFuzz(seedKey, baseIntervalDays) {
  const ivl = Math.max(1, Math.round(Number(baseIntervalDays) || 1));
  if (ivl < 4) return ivl;
  const delta = ivl <= 7 ? 1 : (ivl <= 20 ? Math.max(1, Math.round(ivl * 0.08)) : Math.max(2, Math.round(ivl * 0.05)));
  const str = String(seedKey || 'yandao');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const offset = (h % (2 * delta + 1)) - delta;
  return Math.max(2, ivl + offset);
}

function clampD(val) {
  return Math.max(1, Math.min(10, val));
}

export function scheduleFsrsReview(
  cardInput,
  rating,
  {
    nowMs = Date.now(),
    desiredRetention = FSRS_DEFAULTS.desiredRetention,
    isPretest = false,
    enableFuzz = true,
    cardKey = '',
    weights = FSRS_DEFAULTS.w,
    isRelearningRetry = false,
    allowSameDayDuplicate = false,
    fsrsMap = null
  } = {}
) {
  const card = { ...createFsrsCard(nowMs), ...(cardInput || {}) };
  card.distinctCorrectDays = Array.isArray(card.distinctCorrectDays) ? [...card.distinctCorrectDays] : [];
  card.reviewLog = Array.isArray(card.reviewLog) ? [...card.reviewLog] : [];
  if (isPretest) {
    // Pretesting (errorful generation) is a desirable priming signal; never pollutes lapses or difficulty
    return { ...card, pretestedAt: nowMs };
  }

  const rTarget = clampDesiredRetention(desiredRetention);
  const w = Array.isArray(weights) && weights.length >= 21 ? weights : FSRS_DEFAULTS.w;
  const decay = w[20];
  const prevConsecutiveMisses = Number(card.consecutiveMisses) || 0;
  const elapsedDays = card.lastReviewMs ? Math.max(0, (nowMs - card.lastReviewMs) / 86400000) : 0;
  const dayKey = bjtDateKey(nowMs);
  const lapsedToday = (card.reviewLog || []).some(ev => ev && ev.date === dayKey && ev.rating === 1);
  const lastEv = card.reviewLog[card.reviewLog.length - 1];

  if (isRelearningRetry) {
    if (!lastEv || lastEv.date !== dayKey || lastEv.rating !== rating || !lastEv.isRetry) {
      card.reviewLog.push({ date: dayKey, rating, isRetry: true });
      if (card.reviewLog.length > 60) card.reviewLog = card.reviewLog.slice(-60);
    }
    const existingIvl = Number.isFinite(Number(card.intervalDays)) ? Number(card.intervalDays) : (lapsedToday ? 1 : 0);
    const intervalDays = lapsedToday ? Math.min(existingIvl || 1, 1) : existingIvl;
    return {
      ...card,
      intervalDays,
      engine: FSRS_DEFAULTS.engine
    };
  }

  if (!allowSameDayDuplicate && lastEv && lastEv.date === dayKey && lastEv.rating === rating && !lastEv.isRetry) {
    return { ...card };
  }

  let d = Number(card.d) || 5.0;
  let s = Number(card.s) || 0.0;
  const prevS = s;
  let reps = (Number(card.reps) || 0) + 1;
  let lapses = Number(card.lapses) || 0;
  let consecutiveMisses = Number(card.consecutiveMisses) || 0;

  // Smart-Interval Escape: heal legacy low-S trapped cards on clean Good/Easy passes
  let effectiveElapsed = elapsedDays;
  if (rating >= 3 && card.reps >= 2 && s > 0 && s <= 2.5 && elapsedDays >= 1 && consecutiveMisses === 0 && !lapsedToday) {
    const seedFloor = card.reps >= 4 ? 6.0 : 4.0;
    s = Math.max(s, seedFloor);
    effectiveElapsed = Math.max(elapsedDays, s * 0.75);
  }

  const retrievability = s > 0 ? computeRetrievability(s, effectiveElapsed, decay) : 0.9;

  if (card.reps === 0 || s <= 0) {
    // Official FSRS-6 initial stability & difficulty
    s = w[Math.max(0, Math.min(3, rating - 1))];
    d = clampD(w[4] - Math.exp(w[5] * (rating - 1)) + 1);
    if (card.reps === 0 && rating === 1) {
      lapses += 1;
      consecutiveMisses += 1;
    }
  } else {
    // Official FSRS-6 linear damping + mean reversion to initD(Easy)
    const initD4 = clampD(w[4] - Math.exp(w[5] * 3) + 1);
    const deltaD = -w[6] * (rating - 3);
    const nextD = d + deltaD * ((10 - d) / 9);
    d = clampD(w[7] * initD4 + (1 - w[7]) * nextD);

    if (effectiveElapsed < 1 && rating !== 1) {
      // Official FSRS-6 short-term stability update (w17..w19)
      const sIncShort = Math.exp(w[17] * (rating - 3 + w[18])) * Math.pow(s, -w[19]);
      s = Math.min(3650, Math.max(0.2, s * (rating >= 3 ? Math.max(1, sIncShort) : sIncShort)));
      if (rating >= 3 && !lapsedToday) {
        consecutiveMisses = 0;
      }
    } else if (rating === 1) {
      lapses += 1;
      consecutiveMisses += 1;
      const postLapseS = w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - retrievability));
      s = Math.max(0.2, Math.min(postLapseS, 1.2));
    } else {
      consecutiveMisses = 0;
      const hardPenalty = rating === 2 ? w[15] : 1;
      const easyBonus = rating === 4 ? w[16] : 1;
      const sInc = 1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp(w[10] * (1 - retrievability)) - 1) * hardPenalty * easyBonus;
      s = Math.min(3650, Math.max(0.5, s * sInc));
    }
  }

  // Enforce clean-pass non-regression & smart-interval floors; keep Again/Hard tight
  let intervalDays;
  if (rating === 1) {
    // Again / Forgot: NEVER jumps far — strictly tomorrow (+1d)
    s = Math.min(s, 1.2);
    intervalDays = 1;
  } else if (lapsedToday && rating >= 2) {
    // Same-day pass after an Again lapse: prevent stability explosion & 3-day mastery pollution
    s = Math.min(s, 1.2);
    intervalDays = 1;
  } else if (rating === 2) {
    // Hard / Vague: conservative consolidation — 1d if fragile, else 0.6x capped
    s = prevS > 0 ? Math.max(prevS, Math.min(s, Math.max(2.4, prevS * 1.15))) : Math.max(0.8, Math.min(s, 2.4));
    intervalDays = s <= 2.5 ? 1 : Math.max(2, Math.round(nextIntervalDays(s, rTarget, decay) * 0.6));
  } else {
    // Good (3) or Easy (4)
    if (prevS > 0) s = Math.max(s, prevS);
    if (reps >= 4 && prevConsecutiveMisses === 0 && !lapsedToday && prevS >= 1.5) s = Math.max(s, 10.0);
    else if (reps >= 2 && prevConsecutiveMisses === 0 && !lapsedToday && prevS >= 1.0) s = Math.max(s, 7.0);
    const rawIvl = nextIntervalDays(s, rTarget, decay);
    intervalDays = enableFuzz ? (fsrsMap && rawIvl >= 3 ? pickBalancedDueDate({ baseIntervalDays: rawIvl, nowMs, fsrsMap, cardKey: `${cardKey || card.id || card.target || ''}:${dayKey}` }).intervalDays : deterministicFuzz(`${cardKey || card.id || card.target || ''}:${dayKey}`, rawIvl)) : rawIvl;
  }

  if (rating >= 2 && !lapsedToday) {
    if (!card.distinctCorrectDays.includes(dayKey)) card.distinctCorrectDays.push(dayKey);
  }

  // Append-only event log (deduplicated per same-day same-rating burst, capped at 60 events)
  if (!lastEv || lastEv.date !== dayKey || lastEv.rating !== rating || lastEv.isRetry) {
    card.reviewLog.push({
      date: dayKey,
      rating,
      elapsedDays: Math.round(elapsedDays * 100) / 100
    });
    if (card.reviewLog.length > 60) card.reviewLog = card.reviewLog.slice(-60);
  }

  const leech = lapses >= FSRS_DEFAULTS.leechLapseThreshold || (d >= 9.5 && consecutiveMisses >= 3);

  return {
    ...card,
    d: Math.round(d * 100) / 100,
    s: Math.round(s * 100) / 100,
    r: Math.round(retrievability * 1000) / 1000,
    reps,
    lapses,
    consecutiveMisses,
    leech,
    intervalDays,
    engine: FSRS_DEFAULTS.engine,
    lastReviewMs: nowMs,
    dueMs: nowMs + intervalDays * 86400000
  };
}

export function replayFsrsCardHistory(reviewLog = [], opts = {}) {
  const list = Array.isArray(reviewLog) ? reviewLog : [];
  let card = createFsrsCard();
  for (const ev of list) {
    if (!ev) continue;
    const dtMs = ev?.date ? Date.parse(`${String(ev.date).slice(0, 10)}T12:00:00Z`) : Date.now();
    card = scheduleFsrsReview(card, Number(ev?.rating) || 3, {
      ...opts,
      isRelearningRetry: Boolean(ev?.isRetry),
      nowMs: Number.isFinite(dtMs) ? dtMs : Date.now()
    });
  }
  return card;
}

export function isLeechCard(card) {
  if (!card) return false;
  return Boolean(card.leech || (Number(card.lapses) || 0) >= FSRS_DEFAULTS.leechLapseThreshold || ((Number(card.d) || 0) >= 9.5 && (Number(card.consecutiveMisses) || 0) >= 3));
}

export function evaluateThreeDayCriterion(card) {
  const days = Array.isArray(card?.distinctCorrectDays) ? card.distinctCorrectDays.length : 0;
  const target = FSRS_DEFAULTS.threeDayCriterion;
  const filled = Math.min(target, days);
  return {
    days: filled,
    target,
    graduated: filled >= target,
    dots: `${'● '.repeat(filled)}${'○ '.repeat(Math.max(0, target - filled))}`.trim()
  };
}

export function selectDifficultyTierByStability(stabilityDays = 0) {
  const s = Number(stabilityDays) || 0;
  if (s < 7) return { tier: 1, mode: 'recognition_choice', label: 'Tier 1 · Recognition Pathway' };
  if (s < 30) return { tier: 2, mode: 'chunk_or_cloze', label: 'Tier 2 · Chunk & Cloze Consolidation' };
  return { tier: 3, mode: 'audio_or_free_recall', label: 'Tier 3 · Audio & Free Recall' };
}

export function sortByDescendingRetrievability(cards = [], nowMs = Date.now(), { dailyCap = 80 } = {}) {
  const scored = (Array.isArray(cards) ? cards : []).map((c) => {
    const elapsed = c.lastReviewMs ? Math.max(0, (nowMs - c.lastReviewMs) / 86400000) : 1;
    const r = c.s > 0 ? computeRetrievability(c.s, elapsed) : 0.5;
    return { ...c, currentR: r };
  });
  scored.sort((a, b) => b.currentR - a.currentR);
  return {
    dueToday: scored.slice(0, dailyCap),
    postponed: scored.slice(dailyCap)
  };
}

export function applySmartFuzzLoadBalance(baseIntervalDays, futureLoadByDay = {}, { nowMs = Date.now(), easyWeekdays = [0] } = {}) {
  const base = Math.max(1, Math.round(Number(baseIntervalDays) || 1));
  if (base <= 2) return base;
  const fuzz = Math.max(1, Math.round(base * 0.1));
  let bestDay = base;
  let bestScore = Infinity;
  for (let delta = -fuzz; delta <= fuzz; delta++) {
    const cand = Math.max(2, base + delta);
    const dtBjt = new Date(nowMs + cand * 86400000 + 8 * 3600000);
    const key = dtBjt.toISOString().slice(0, 10);
    const rawLoad = Number(futureLoadByDay[key] || 0);
    const isEasyDay = Array.isArray(easyWeekdays) && easyWeekdays.includes(dtBjt.getUTCDay());
    const score = rawLoad + (isEasyDay ? 25 : 0) + Math.abs(delta) * 0.01;
    if (score < bestScore) {
      bestScore = score;
      bestDay = cand;
    }
  }
  return bestDay;
}

export function disperseSiblingDates(cards = [], minGapDays = 2) {
  const byLemma = new Map();
  const out = cards.map((c) => ({ ...c }));
  for (const card of out) {
    const key = String(card.lemmaId || card.target || '').toLowerCase().trim();
    if (!key) continue;
    const prev = byLemma.get(key) || [];
    for (const other of prev) {
      const diffDays = Math.abs((card.dueMs || 0) - (other.dueMs || 0)) / 86400000;
      if (diffDays < minGapDays) {
        card.dueMs = (other.dueMs || Date.now()) + minGapDays * 86400000;
      }
    }
    prev.push(card);
    byLemma.set(key, prev);
  }
  return out;
}

function normLevenshtein(a, b) {
  const x = String(a || '').toLowerCase();
  const y = String(b || '').toLowerCase();
  const m = x.length, n = y.length;
  if (!m || !n) return 1;
  const dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = x[i - 1] === y[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[n] / Math.max(m, n);
}

export function burySameDayConfusables(queue = [], stabilityByWord = {}) {
  const kept = [];
  const buried = [];
  for (const item of (Array.isArray(queue) ? queue : [])) {
    const w = String(item?.target || '').toLowerCase().trim();
    const s = Number(stabilityByWord[w] || 0);
    if (w.length >= 4 && s < 7) {
      const clashes = kept.some((k) => {
        const kw = String(k?.target || '').toLowerCase().trim();
        const ks = Number(stabilityByWord[kw] || 0);
        return kw && kw !== w && ks < 7 && normLevenshtein(w, kw) <= 0.35;
      });
      if (clashes) {
        buried.push({ ...item, buriedReason: 'same_day_confusable_anti_clustering', delayDays: 3 });
        continue;
      }
    }
    kept.push(item);
  }
  return { kept, buried };
}

export function interleaveReviewQueue(items = []) {
  const list = Array.isArray(items) ? [...items] : [];
  if (list.length <= 2) return list;
  const buckets = new Map();
  for (const it of list) {
    const key = String(it.batchGroup || it.topic || it.type || 'default');
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(it);
  }
  const result = [];
  const keys = [...buckets.keys()];
  let remaining = list.length;
  while (remaining > 0) {
    for (const k of keys) {
      const b = buckets.get(k);
      if (b && b.length) {
        result.push(b.shift());
        remaining--;
      }
    }
  }
  return result;
}

export function computeStabilityDistribution(fsrsMap = {}) {
  const dist = { sprout: 0, solidifying: 0, longTerm: 0, permanent: 0 };
  for (const card of Object.values(fsrsMap || {})) {
    const s = Number(card?.s || 0);
    if (s < 7) dist.sprout++;
    else if (s < 30) dist.solidifying++;
    else if (s < 90) dist.longTerm++;
    else dist.permanent++;
  }
  return dist;
}

// v20.8.0 (Tracks 01 & 03): Multi-Skill FSRS Presets & RT Pseudo-Mastery Downgrade Guard
export const FSRS_SKILL_PRESETS = Object.freeze({
  vocab: { desiredRetention: 0.88, maxIntervalDays: 365, shortStepsMin: [1, 10] },
  grammar: { desiredRetention: 0.92, maxIntervalDays: 180, minErrorFreeSpacedSessions: 2 },
  speaking_phonetics: { desiredRetention: 0.92, maxIntervalDays: 180, targetSpacingDays: 3 },
});

export function applyRtPseudoMasteryGuard({
  correct = false,
  rtMs = 2000,
  fluentBaselineMs = 3500,
  slowCapMs = 18000,
  lapseMs = Infinity,
} = {}) {
  if (!correct) return { rating: 1, pseudoMastery: false, reason: 'incorrect_lapse' };
  const rt = Number(rtMs) || 0;
  // v22.4.5: A correct answer NEVER wipes FSRS stability to Lapse (rating 1) just for reading the sentence.
  // > slowCapMs (18s) gently caps to Hard (rating 2); <= 18s earns normal Good (3) or Easy (4).
  if (Number.isFinite(lapseMs) && rt > lapseMs) return { rating: 2, pseudoMastery: true, reason: 'hesitant_downgrade_hard' };
  if (rt > slowCapMs) return { rating: 2, pseudoMastery: true, reason: 'hesitant_downgrade_hard' };
  if (rt > 0 && rt <= fluentBaselineMs) return { rating: 4, pseudoMastery: false, reason: 'fluent_automatic' };
  return { rating: 3, pseudoMastery: false, reason: 'normal_good' };
}

// v22.5.1 (Wave 2 · Track 3): Min-Load Smart Fuzzing, Descending-R Backlog Triage & Scaffold-then-Cooldown Leech Rescue
export function isCardParked(card, nowMs = Date.now()) {
  if (!card || typeof card !== 'object') return false;
  const until = Number(card.parkedUntil);
  return Number.isFinite(until) && until > nowMs;
}

export function pickBalancedDueDate({
  baseIntervalDays = 1,
  nowMs = Date.now(),
  fsrsMap = {},
  cardKey = '',
  minIntervalForFuzz = 3,
} = {}) {
  const base = Math.max(1, Math.round(Number(baseIntervalDays) || 1));
  if (base < minIntervalForFuzz) {
    const dueMs = nowMs + base * 86400000;
    return { intervalDays: base, dueMs, dueDay: bjtDateKey(dueMs), load: 0, fuzzed: false };
  }
  const loadByDay = {};
  for (const [k, c] of Object.entries(fsrsMap || {})) {
    if (!c || c.suspended || isCardParked(c, nowMs) || (cardKey && k === cardKey)) continue;
    const dMs = Number(c.dueMs);
    if (!Number.isFinite(dMs) || dMs <= 0) continue;
    const dk = bjtDateKey(dMs);
    loadByDay[dk] = (loadByDay[dk] || 0) + 1;
  }
  const delta = base <= 7 ? 1 : (base <= 20 ? Math.max(1, Math.round(base * 0.08)) : Math.max(2, Math.round(base * 0.05)));
  let bestIvl = base;
  let bestLoad = Infinity;
  let bestDist = Infinity;
  for (let d = -delta; d <= delta; d++) {
    const cand = Math.max(2, base + d);
    const dk = bjtDateKey(nowMs + cand * 86400000);
    const load = loadByDay[dk] || 0;
    const dist = Math.abs(cand - base);
    if (load < bestLoad || (load === bestLoad && dist < bestDist)) {
      bestLoad = load;
      bestDist = dist;
      bestIvl = cand;
    }
  }
  const dueMs = nowMs + bestIvl * 86400000;
  return { intervalDays: bestIvl, dueMs, dueDay: bjtDateKey(dueMs), load: bestLoad, fuzzed: bestIvl !== base };
}

export function triageOverdueBacklog(fsrsMap = {}, { nowMs = Date.now(), threshold = 25, maxTake = 40 } = {}) {
  const overdue = [];
  for (const [key, card] of Object.entries(fsrsMap || {})) {
    if (!card || card.suspended || isCardParked(card, nowMs)) continue;
    const dueMs = Number(card.dueMs);
    if (!Number.isFinite(dueMs) || dueMs > nowMs) continue;
    const elapsedDays = card.lastReviewMs ? Math.max(0, (nowMs - card.lastReviewMs) / 86400000) : 1;
    const currentR = card.s > 0 ? computeRetrievability(card.s, elapsedDays) : 0.5;
    overdue.push({ key, currentR, s: Number(card.s) || 0, dueMs });
  }
  overdue.sort((a, b) => b.currentR - a.currentR);
  const triggered = overdue.length > threshold;
  return {
    overdueCount: overdue.length,
    threshold,
    triggered,
    pillLabel: triggered ? `Backlog Triage · High-R First (${overdue.length} due)` : '',
    prioritizedKeys: overdue.slice(0, maxTake).map((x) => x.key),
    items: overdue.slice(0, maxTake),
  };
}

export function buildLeechRescuePlan(card, { exampleEn = '', cooldownDays = 14 } = {}) {
  const lapses = Number(card?.lapses) || 0;
  const isLeech = isLeechCard(card);
  return {
    isLeech,
    lapses,
    scaffoldContext: String(exampleEn || '').trim(),
    canPark14d: isLeech,
    cooldownDays: Math.max(1, Math.round(Number(cooldownDays) || 14)),
  };
}

export function parkLeechCard(card, { nowMs = Date.now(), cooldownDays = 14 } = {}) {
  const base = { ...createFsrsCard(nowMs), ...(card || {}) };
  const days = Math.max(1, Math.round(Number(cooldownDays) || 14));
  const parkedUntil = nowMs + days * 86400000;
  return {
    ...base,
    parkedUntil,
    parkedUntilDay: bjtDateKey(parkedUntil),
    leechCooldownCount: (Number(base.leechCooldownCount) || 0) + 1,
    // Strictly preserve FSRS history (s, d, reps, lapses, reviewLog, distinctCorrectDays)
    suspended: Boolean(base.suspended),
  };
}

// v22.5.1 In-place Review Card FSRS-6 Interval Sub-labels & 2px Stability Ribbon (Zero New Controls)
export function formatFsrsIntervalHint(days) {
  const d = Number(days);
  if (!Number.isFinite(d) || d <= 0) return '<1d';
  if (d < 1) return '<1d';
  if (d < 60) return `${Math.round(d)}d`;
  const mo = d / 30;
  return `${mo.toFixed(1).replace(/\.0$/, '')}mo`;
}

export function computeStabilityRibbonToken(card) {
  const s = Math.max(0, Number(card?.s ?? card?.stability ?? 0));
  if (s >= 60) {
    return { tier: 'graduated', stabilityDays: Number(s.toFixed(1)), pct: 100, color: '#059669' };
  }
  if (s >= 21) {
    const pct = Math.min(96, Math.round(65 + ((s - 21) / 39) * 31));
    return { tier: 'high', stabilityDays: Number(s.toFixed(1)), pct, color: '#0d9488' };
  }
  if (s >= 7) {
    const pct = Math.min(64, Math.round(35 + ((s - 7) / 14) * 29));
    return { tier: 'mid', stabilityDays: Number(s.toFixed(1)), pct, color: '#ca8a04' };
  }
  const pct = Math.max(12, Math.min(34, Math.round(12 + (s / 7) * 22)));
  return { tier: 'low', stabilityDays: Number(s.toFixed(1)), pct, color: '#d97706' };
}

export function previewKvnFsrsIntervals(card, opts = {}) {
  const snapshot = card ? { ...card } : null;
  const out = {};
  for (const [kvn, rating] of [['K', 3], ['V', 2], ['N', 1]]) {
    const next = scheduleFsrsReview(snapshot ? { ...snapshot } : null, rating, opts);
    const days = Number(next?.scheduled_days ?? next?.intervalDays ?? 0);
    out[kvn] = { days, label: formatFsrsIntervalHint(days) };
  }
  return out;
}


/**
 * v22.22.0: Closed-form Workload-vs-Desired-Retention Pareto forecaster (zero-ML, O(N * K)).
 */
export function forecastWorkloadPareto(fsrsMap = {}, {
  candidates = [0.80, 0.85, 0.88, 0.90, 0.93],
  decay = FSRS_DEFAULTS.w[20]
} = {}) {
  const cards = Object.values(fsrsMap || {}).filter(c => c && Number(c.s) > 0);
  const points = [];
  for (const dr of candidates) {
    const clampedDr = Math.max(0.75, Math.min(0.95, Number(dr) || 0.9));
    let dailyReviews = 0;
    let sumR = 0;
    for (const c of cards) {
      const s = Math.max(0.2, Number(c.s) || 0.4);
      const ivl = Math.max(1, nextIntervalDays(s, clampedDr, decay));
      dailyReviews += 1 / ivl;
      sumR += clampedDr;
    }
    points.push({
      desiredRetention: clampedDr,
      expectedDailyReviews: Number(dailyReviews.toFixed(2)),
      projectedKnowledgeSum: Number(sumR.toFixed(2))
    });
  }
  for (let i = 0; i < points.length; i++) {
    if (i === 0) {
      points[i].marginalEfficiency = null;
    } else {
      const dR = points[i].projectedKnowledgeSum - points[i - 1].projectedKnowledgeSum;
      const dRev = Math.max(0.01, points[i].expectedDailyReviews - points[i - 1].expectedDailyReviews);
      points[i].marginalEfficiency = Number((dR / dRev).toFixed(3));
    }
  }
  return { cardCount: cards.length, points };
}

/**
 * v22.22.0: Measure empirical true retention vs desiredRetention from card reviewLogs.
 */
export function measureTrueRetentionDrift(fsrsMap = {}, {
  desiredRetention = 0.90,
  minSamples = 20
} = {}) {
  const targetR = Math.max(0.75, Math.min(0.95, Number(desiredRetention) || 0.90));
  let samples = 0;
  let passed = 0;
  for (const c of Object.values(fsrsMap || {})) {
    const log = Array.isArray(c?.reviewLog) ? c.reviewLog : [];
    for (const ev of log) {
      if (!ev || ev.isRetry) continue;
      if (Number(ev.elapsedDays ?? 1) < 1) continue;
      samples += 1;
      if (Number(ev.rating || 0) >= 2) passed += 1;
    }
  }
  if (samples < minSamples) {
    return { trueR: null, targetR, delta: 0, samples, status: 'collecting', suggestedDr: targetR };
  }
  const trueR = Number((passed / samples).toFixed(4));
  const delta = Number((trueR - targetR).toFixed(4));
  let status = 'aligned';
  let suggestedDr = targetR;
  if (delta >= 0.04) {
    status = 'over';
    suggestedDr = Number(Math.max(0.80, targetR - 0.02).toFixed(2));
  } else if (delta <= -0.04) {
    status = 'under';
    suggestedDr = Number(Math.min(0.93, targetR + 0.02).toFixed(2));
  }
  return { trueR, targetR, delta, samples, status, suggestedDr };
}
