/**
 * Adversity, Grit & Cultivation Aesthetics Engine (14.0.0)
 * Transforms difficulty, errors, and long-term repetition into calm,
 * dignified momentum grounded in Growth Mindset psychology.
 *
 * CRITICAL INTEGRITY RULE:
 * Realms and grit badges are derived strictly from authentic local records
 * (independent K recalls, real active minutes, real micro-rehearsal recoveries).
 * They NEVER represent official IELTS bands, CEFR levels, or fabricated streaks.
 */

export const CULTIVATION_REALMS = Object.freeze([
  { id: 1, name: 'Awakening', en: 'Awakening', minScore: 0, motto: 'Every long journey begins with today\'s first spoken line and written word.' },
  { id: 2, name: 'Clearing the Mist', en: 'Clearing the Mist', minScore: 25, motto: 'Blanking out is not regression — it is the exact moment the fog begins to lift.' },
  { id: 3, name: 'Tempering the Edge', en: 'Tempering the Edge', minScore: 80, motto: 'True instinct is forged through friction, hesitation, and deliberate correction.' },
  { id: 4, name: 'Breaking Through', en: 'Breaking Through', minScore: 180, motto: 'The toughest words and longest sentences hold the exact keys to your next leap.' },
  { id: 5, name: 'Forged in Fire', en: 'Forged in Fire', minScore: 360, motto: 'Repetition is not drudgery — it is how unfamiliar phrasing becomes muscle memory.' },
  { id: 6, name: 'Weaving Discourse', en: 'Weaving Discourse', minScore: 650, motto: 'Moving from isolated words to connected logic gives your English real structure and power.' },
  { id: 7, name: 'Ascending the Peak', en: 'Ascending the Peak', minScore: 1100, motto: 'The climb is steep, yet every step behind you is paved with real work and proof.' },
  { id: 8, name: 'Effortless Mastery', en: 'Effortless Mastery', minScore: 1800, motto: 'Deep accumulation, steady daily inches, lasting mastery.' }
]);

export const ADVERSITY_QUOTES = Object.freeze({
  home: [
    { zh: 'Difficulty is not a roadblock — it is the filter that reveals your real edge.', en: 'The impediment to action advances action. What stands in the way becomes the way.' },
    { zh: 'Even on a low-energy day, finishing one real rep beats yesterday\'s urge to skip.', en: 'Fall seven times, stand up eight. Consistency outlasts intensity.' },
    { zh: 'Don\'t wait for peak energy to start — taking the first step pulls focus back online.', en: 'Action precedes motivation. Start small, stay steady, finish strong.' }
  ],
  error: [
    { zh: 'A miss right here is gold — your brain just caught a blind spot in live context, the prime moment to rewire it.', en: 'Every error with immediate contrast is a neural pathway being rebuilt stronger.' },
    { zh: 'Never fear missing in practice: exposing a gap a hundred times here beats freezing once when it counts.', en: 'Struggle during retrieval is not failure; it is the exact mechanism of durable memory.' },
    { zh: 'Place the distractor beside the target, see the exact boundary, and the word is truly yours.', en: 'Distinguishing near-misses turns fragile recognition into lasting precision.' }
  ],
  rehearsal: [
    { zh: 'Strike while the iron is hot: reclaim the few words that just tripped you up.', en: 'Reclaim the words that tripped you up—this 30-second round locks them in.' },
    { zh: 'What separates mastery from average is the willingness to revisit what just stung.', en: 'Mastery lives in the deliberate second look at what felt hardest.' }
  ],
  difficult: [
    { zh: 'Go straight for the toughest reps — every stubborn word you crack raises your ceiling.', en: 'Smooth seas never made a skilled sailor. Face the stubborn words head-on.' },
    { zh: 'Feeling the stretch means you are in the real growth zone, not coasting on autopilot.', en: 'Desirable difficulty is the unmistakable signal that real learning is happening.' }
  ],
  transfer: [
    { zh: 'Jumping from understanding to producing is the hardest leap — put down your first raw draft.', en: 'Imperfect original output beats passive reading every single time.' },
    { zh: 'Skip perfection on pass one: get the thought standing in English, then sharpen it against the model.', en: 'First build the thought in English, then sharpen its lexical edge.' }
  ],
  complete: [
    { zh: 'Another real session logged! Every clean finish builds the fluency you are working toward.', en: 'Another brick laid in your fortress of fluency. Well fought today.' },
    { zh: 'The road is long, yet every focused minute and battle report today is rock-solid proof.', en: 'Discipline is choosing between what you want now and what you want most.' }
  ]
});

/**
 * Computes the learner's authentic cultivation realm from real local progress.
 * Score formula: (independent K items * 3) + (real active minutes * 1) + (completed sessions * 2).
 */
export function computeCultivationRealm({ items = [], sessions = [], attempts = [] } = {}) {
  const kCount = (Array.isArray(items) ? items : []).filter(i => i && i.status === 'K').length;
  const totalMinutes = Math.round(
    (Array.isArray(sessions) ? sessions : []).reduce((sum, s) => sum + Math.max(0, Number(s?.activeMs || 0)), 0) / 60000
  );
  const sessionCount = Array.isArray(sessions) ? sessions.length : 0;
  const effortScore = kCount * 3 + totalMinutes + sessionCount * 2;

  let current = CULTIVATION_REALMS[0];
  let next = CULTIVATION_REALMS[1] || null;
  for (let i = 0; i < CULTIVATION_REALMS.length; i++) {
    if (effortScore >= CULTIVATION_REALMS[i].minScore) {
      current = CULTIVATION_REALMS[i];
      next = CULTIVATION_REALMS[i + 1] || null;
    }
  }

  const progressPct = next
    ? Math.min(100, Math.max(0, Math.round(((effortScore - current.minScore) / Math.max(1, next.minScore - current.minScore)) * 100)))
    : 100;

  return {
    realmIndex: current.id,
    realmName: current.name,
    realmEn: current.en,
    motto: current.motto,
    effortScore,
    kCount,
    totalMinutes,
    nextRealmName: next ? next.name : null,
    pointsToNext: next ? Math.max(0, next.minScore - effortScore) : 0,
    progressPct,
    isAuthenticMetric: true
  };
}

/**
 * Deterministically picks a fitting adversity/grit quote for the current moment.
 */
export function getAdversityQuote(context = 'home', seed = 0) {
  const pool = ADVERSITY_QUOTES[context] || ADVERSITY_QUOTES.home;
  const idx = Math.abs(Number(seed) || 0) % pool.length;
  return pool[idx];
}

/**
 * Computes authentic grit milestone badges strictly from verified local data.
 */
export function computeGritBadges({ items = [], sessions = [], vocabularyAttempts = [], transferAttempts = [] } = {}) {
  const totalMinutes = Math.round((Array.isArray(sessions) ? sessions : []).reduce((s, r) => s + Math.max(0, Number(r?.activeMs || 0)), 0) / 60000);
  const kCount = (Array.isArray(items) ? items : []).filter(i => i?.status === 'K').length;
  const recovered = (Array.isArray(vocabularyAttempts) ? vocabularyAttempts : []).filter(a => a?.rehearsalPassed).length;
  const writtenTransfers = (Array.isArray(transferAttempts) ? transferAttempts : []).filter(t => String(t?.firstAnswer || '').trim().length > 10).length;

  return [
    { id: 'first_step', icon: '🔥', title: 'First Spark', desc: 'Logged your first authentic study session', unlocked: sessions.length > 0 || vocabularyAttempts.length > 0 },
    { id: 'adversity_bounce', icon: '🛡️', title: 'Comeback', desc: 'Recovered a missed word in intra-journey micro-rehearsal', unlocked: recovered >= 1 },
    { id: 'deep_focus', icon: '⛰️', title: 'Deep Focus', desc: 'Accumulated 60+ minutes of active foreground practice', unlocked: totalMinutes >= 60 },
    { id: 'independent_k', icon: '⚔️', title: 'Breakthrough', desc: 'Reached 20 independently mastered (K) cards', unlocked: kCount >= 20 },
    { id: 'output_forge', icon: '✍️', title: 'Output Forged', desc: 'Completed at least 3 independent English transfer outputs', unlocked: writtenTransfers >= 3 }
  ];
}

// v20.8.0 (Track 24): Anti-Burnout Flexible Streak with 2 Weekly Emergency Reserves & 48h Repair
export function computeFlexibleStreakState(sessionDates = [], { todayStr = null, weeklyReserves = 2, repairWindowHours = 48 } = {}) {
  const uniq = [...new Set((sessionDates || []).map(d => String(d || '').slice(0, 10)).filter(Boolean))].sort();
  const refYmd = todayStr ? String(todayStr).slice(0, 10) : new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  const refDate = new Date(`${refYmd}T00:00:00Z`);
  const dayMs = 86400000;
  const iso = (d) => d.toISOString().slice(0, 10);
  const set = new Set(uniq);

  // Rolling 30-day consistency
  let active30 = 0;
  for (let i = 0; i < 30; i++) {
    if (set.has(iso(new Date(refDate.getTime() - i * dayMs)))) active30++;
  }

  // Last 7 days misses vs weekly emergency reserves
  let misses7 = 0;
  for (let i = 0; i < 7; i++) {
    if (!set.has(iso(new Date(refDate.getTime() - i * dayMs)))) misses7++;
  }
  const reservesUsed = Math.min(misses7, weeklyReserves);
  const reservesLeft = Math.max(0, weeklyReserves - reservesUsed);
  const todayDone = set.has(iso(refDate));
  const yesterdayDone = set.has(iso(new Date(refDate.getTime() - dayMs)));
  const twoDaysAgoDone = set.has(iso(new Date(refDate.getTime() - 2 * dayMs)));
  const repairEligible = !todayDone && !yesterdayDone && twoDaysAgoDone && repairWindowHours >= 48;

  return {
    activeDays30: active30,
    consistencyPct30: Math.round((active30 / 30) * 100),
    weeklyReservesTotal: weeklyReserves,
    weeklyReservesLeft: reservesLeft,
    repairEligible,
    showBrokenRedX: false, // Track 24: Never flash punishing broken-streak red-X alerts
    mvdFloorMinutes: 5,
    targetTslwMinutes: 20,
  };
}
