/**
 * YanDao Cultivation Palace v21.5.0 — Flagship Open-Source + Apple HIG + SLA Upgrade Engine
 * Zero-dependency vanilla ES module (iOS Safari standalone PWA hardened).
 * Synthesizes battle-tested patterns from:
 * - Apple HIG / dev-okazawa/liquid-glass-nav / emilkowalski/vaul / Framework7
 * - edwork/activity-rings-card / glutanimate/review-heatmap / anki_fsrs_visualizer
 * - simjanos-dev/linguacafe / LuteOrg/lute-v3 / readest/readest
 * - RealKai42/qwerty-learner / zyronon/typewords / monkeytype / AnkiDroid
 * - mxggle/shadowing / asbplayer / Language Reactor
 * - BaesTheorem/plainsong / kpdecker/jsdiff / JoshNguyen13/Voice-Tutor
 * - FreeDictionaryAPI / Datamuse API / Tatoeba API v1 (live-verified CORS, zero API key)
 */

// ---------------------------------------------------------------------------
// 1. Zero-Asset Web Audio API Tactile Synth (iOS Safari suspended/interrupted safe)
// ---------------------------------------------------------------------------
let _synthCtx = null;

function ensureSynthContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_synthCtx) {
    try { _synthCtx = new Ctx(); } catch { return null; }
  }
  if (_synthCtx.state === 'suspended' || _synthCtx.state === 'interrupted') {
    try { _synthCtx.resume().catch(() => {}); } catch {}
  }
  return _synthCtx;
}

function playSynthTone(freqStart, freqEnd, dur, type = 'sine', gainPeak = 0.055, delay = 0) {
  const ctx = ensureSynthContext();
  if (!ctx || ctx.state !== 'running') return;
  try {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gainPeak, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.015);
  } catch {}
}

export const tactileSynth = {
  unlock() { ensureSynthContext(); },
  tick(enabled = true) {
    if (!enabled) return;
    playSynthTone(420, 140, 0.024, 'triangle', 0.045);
    try { navigator?.vibrate?.(8); } catch {}
  },
  error(enabled = true) {
    if (!enabled) return;
    playSynthTone(170, 115, 0.09, 'sawtooth', 0.042);
    try { navigator?.vibrate?.([18, 25, 18]); } catch {}
  },
  wordClear(streak = 1, enabled = true) {
    if (!enabled) return;
    const semi = Math.min(Math.max(0, Number(streak || 1) - 1), 12);
    const base = 523.25 * Math.pow(2, semi / 12);
    playSynthTone(base, base, 0.085, 'sine', 0.055, 0);
    playSynthTone(base * 1.5, base * 1.5, 0.14, 'sine', 0.055, 0.065);
    try { navigator?.vibrate?.(12); } catch {}
  }
};

// ---------------------------------------------------------------------------
// 2. Syllable Splitter & Live Character-by-Character Letter Slot Board
// ---------------------------------------------------------------------------
export function splitWordSyllables(word = '') {
  const clean = String(word || '').trim();
  if (!clean) return [];
  if (clean.includes(' ')) return clean.split(/(\s+)/).filter(Boolean);
  const parts = clean.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?![aeiouy]))*/gi);
  if (!parts || parts.join('').length !== clean.length) return [clean];
  return parts;
}

export function createLiveSpellingSlotBoard(target = '', { syllables = null, initialTyped = '' } = {}) {
  if (typeof document === 'undefined') return null;
  const cleanTarget = String(target || '').trim();
  if (!cleanTarget || cleanTarget.length > 36) return null;

  const wrap = document.createElement('div');
  wrap.className = 'yd-slot-board';

  const headerRow = document.createElement('div');
  headerRow.className = 'yd-slot-header';
  const sylParts = Array.isArray(syllables) && syllables.length ? syllables : splitWordSyllables(cleanTarget);
  const meta = document.createElement('span');
  meta.className = 'tiny yd-slot-meta';
  const words = cleanTarget.split(/\s+/).filter(Boolean);
  const letterCount = cleanTarget.replace(/\s+/g, '').length;
  meta.textContent = words.length > 1
    ? `${words.length} words · ${letterCount} letters (${words.map(w => w.length).join(' + ')})`
    : `${letterCount} letters · ${sylParts.filter(s => s.trim()).length} syllable chunk(s)`;
  const comboBadge = document.createElement('span');
  comboBadge.className = 'yd-combo-pill';
  comboBadge.hidden = true;
  headerRow.append(meta, comboBadge);

  const chunksEl = document.createElement('div');
  chunksEl.className = 'yd-word-chunks';
  chunksEl.setAttribute('aria-hidden', 'true');

  wrap.append(headerRow, chunksEl);

  const update = (typed = '', { streak = 0, revealAll = false } = {}) => {
    const raw = String(typed || '');
    chunksEl.replaceChildren();
    let cursor = 0;
    let colorIdx = 0;
    for (const part of sylParts) {
      if (/^\s+$/.test(part)) {
        const sp = document.createElement('span');
        sp.className = 'yd-slot-space';
        chunksEl.append(sp);
        cursor += part.length;
        continue;
      }
      const sylEl = document.createElement('span');
      sylEl.className = 'yd-syl-group';
      sylEl.dataset.syl = String(colorIdx % 4);
      colorIdx++;
      for (const ch of part) {
        const i = cursor++;
        const t = raw[i];
        const slot = document.createElement('span');
        slot.className = 'yd-letter-slot';
        let state = 'idle';
        if (t !== undefined) {
          state = t.toLowerCase() === ch.toLowerCase() ? 'ok' : 'err';
        } else if (i === raw.length) {
          state = 'active';
        }
        slot.dataset.state = state;
        slot.textContent = t !== undefined ? t : (revealAll ? ch : '');
        sylEl.append(slot);
      }
      chunksEl.append(sylEl);
    }

    if (streak >= 2) {
      comboBadge.hidden = false;
      comboBadge.dataset.tier = streak >= 10 ? 'fire' : streak >= 5 ? 'hot' : 'warm';
      comboBadge.textContent = `🔥 ${streak}x streak`;
      comboBadge.classList.remove('is-pop');
      void comboBadge.offsetWidth;
      comboBadge.classList.add('is-pop');
    } else {
      comboBadge.hidden = true;
    }
  };

  update(initialTyped);
  wrap.updateSlots = update;
  return wrap;
}

// ---------------------------------------------------------------------------
// 3. FSRS Retrievability Calculation & Memory-Strength Bar
// ---------------------------------------------------------------------------
export function computeFsrsRetrievability(elapsedDays = 0, stabilityDays = 1, decay = -0.1542) {
  const s = Math.max(0.1, Number(stabilityDays) || 1);
  const t = Math.max(0, Number(elapsedDays) || 0);
  const factor = Math.pow(0.9, 1 / decay) - 1;
  const r = Math.pow(1 + (factor * t) / s, decay);
  return Math.max(0, Math.min(1, r));
}

export function createFsrsRetrievabilityBar(item = {}, fsrsCard = null) {
  if (typeof document === 'undefined') return null;
  const stability = Number(fsrsCard?.s ?? fsrsCard?.stability ?? item?.s ?? item?.stability ?? (item?.status === 'K' ? 14 : item?.status === 'V' ? 3 : 1)) || 1;
  const lastAt = fsrsCard?.lastReviewMs ?? fsrsCard?.lastReview ?? item?.lastReviewedAt ?? item?.updatedAt ?? null;
  const elapsedDays = lastAt ? Math.max(0, (Date.now() - new Date(lastAt).getTime()) / 86400000) : (item?.status === 'K' ? 2 : 0.5);
  const pct = Math.round(computeFsrsRetrievability(elapsedDays, stability) * 100);
  const zone = pct < 80 ? 'fragile' : pct < 90 ? 'due' : 'strong';

  const box = document.createElement('div');
  box.className = 'yd-fsrs-r-wrap';
  const row = document.createElement('div');
  row.className = 'yd-fsrs-r-meta';
  const lbl = document.createElement('span');
  lbl.className = 'tiny';
  lbl.textContent = `FSRS Retrievability ${pct}% · Stability ${Math.round(stability * 10) / 10}d`;
  const tag = document.createElement('span');
  tag.className = `yd-fsrs-r-tag is-${zone}`;
  tag.textContent = zone === 'fragile' ? 'Fragile' : zone === 'due' ? 'Optimal Window' : 'Solid';
  row.append(lbl, tag);

  const track = document.createElement('div');
  track.className = 'yd-fsrs-r-track';
  const fill = document.createElement('div');
  fill.className = 'yd-fsrs-r-fill';
  fill.dataset.zone = zone;
  fill.style.width = `${pct}%`;
  track.append(fill);

  box.append(row, track);
  return box;
}

// ---------------------------------------------------------------------------
// 4. Apple Fitness 3-Ring Home Widget + 7-Day Conic Momentum Strip
// ---------------------------------------------------------------------------

function bjtDateKeyFallback(dt) {
  return new Date(dt.getTime() + 8 * 3600000).toISOString().slice(0, 10);
}

// Real-time daily study check-in aggregator (counts ANY real study activity, NOT gated on exporting battle reports)
export function collectDailyStudyActivityMap(data = {}, dateKeyFn = null) {
  const keyOf = d => {
    const dt = d instanceof Date ? d : new Date(d);
    if (Number.isNaN(dt.getTime())) return '';
    return dateKeyFn ? dateKeyFn(dt) : bjtDateKeyFallback(dt);
  };
  const map = new Map(); // dateKey -> { ms, events }
  const touch = (dk, ms = 0, events = 0) => {
    if (!dk || !/^\d{4}-\d{2}-\d{2}$/.test(dk)) return;
    const cur = map.get(dk) || { ms: 0, events: 0 };
    cur.ms += Math.max(0, Number(ms) || 0);
    cur.events += Math.max(0, Number(events) || 0);
    map.set(dk, cur);
  };
  const addBuckets = (buckets, fallbackDate, fallbackMs = 0) => {
    let used = false;
    if (buckets && typeof buckets === 'object') {
      for (const [dk, ms] of Object.entries(buckets)) {
        if (Number(ms) > 0) { touch(dk, Number(ms), 0); used = true; }
      }
    }
    if (!used && Number(fallbackMs) > 0 && fallbackDate) {
      touch(keyOf(fallbackDate), Number(fallbackMs), 0);
    }
  };

  // 1) Direct live study page timer buckets (spelling / complexLab / companion / etc.)
  if (data.studyTimeByDay && typeof data.studyTimeByDay === 'object') {
    for (const [dk, ms] of Object.entries(data.studyTimeByDay)) {
      if (Number(ms) > 0) touch(dk, Number(ms), 0);
    }
  }
  // 2) Active & finished sessions
  for (const s of (data.sessions || [])) {
    if (!s) continue;
    const ms = Number(s.activeMs || 0) || (Number(s.activeSeconds || 0) * 1000);
    addBuckets(s.activeByDay, s.endedAt || s.startedAt, ms);
    if (s.count > 0) touch(keyOf(s.endedAt || s.startedAt), 0, Number(s.count));
  }
  if (data.activeSession && typeof data.activeSession === 'object') {
    addBuckets(data.activeSession.activeByDay, data.activeSession.startedAt || new Date(), Number(data.activeSession.activeMs || 0));
  }
  // 3) Live unfinished dailyJourney stages (vocabulary, reading, speech, transfer, spelling, complexLab)
  const j = data.dailyJourney;
  if (j && typeof j === 'object') {
    const jFallback = j.startedAt || new Date();
    for (const prefix of ['vocabulary', 'reading', 'speech', 'transfer', 'spelling', 'complexLab']) {
      addBuckets(j[`${prefix}ActiveByDay`], jFallback, Number(j[`${prefix}Ms`] || 0));
    }
    for (const sp of (j.spellingAttempts || [])) {
      const ts = sp?.firstSubmittedAt || sp?.completedAt;
      if (ts && !sp.skipped) touch(keyOf(ts), 0, 1);
    }
  }
  if (data.paperStoryPractice && typeof data.paperStoryPractice === 'object') {
    addBuckets(data.paperStoryPractice.activeByDay, data.paperStoryPractice.startedAt || new Date(), Number(data.paperStoryPractice.activeMs || 0));
  }
  // 4) Fine-grained study interactions (attempts, vocab, reading marks, retelling, speech transfer, reports)
  for (const list of [
    data.attempts,
    data.vocabularyAttempts,
    data.readingMarks,
    data.readingRetellingAttempts,
    data.speechTransferAttempts,
    data.listeningDiagnosticAttempts,
    data.reports,
  ]) {
    for (const row of (list || [])) {
      const ts = row?.at || row?.timestamp || row?.firstSubmittedAt || row?.createdAt || row?.generatedAt || row?.updatedAt;
      if (ts) touch(keyOf(ts), 0, 1);
    }
  }
  return map;
}

export function computeHomeRingMetrics(data = {}, summary = {}, dateKeyFn = null) {
  const todayKey = dateKeyFn ? dateKeyFn(new Date()) : bjtDateKeyFallback(new Date());
  const keyOf = ts => {
    if (!ts) return '';
    const dt = new Date(ts);
    return Number.isNaN(dt.getTime()) ? '' : (dateKeyFn ? dateKeyFn(dt) : bjtDateKeyFallback(dt));
  };
  const actMap = collectDailyStudyActivityMap(data, dateKeyFn);
  const todayAct = actMap.get(todayKey) || { ms: 0, events: 0 };
  const liveMinsToday = Math.max(Number(summary.todayMinutes || 0), Math.round(todayAct.ms / 60000));

  const todayAttempts = (data.attempts || []).filter(a => keyOf(a?.at || a?.timestamp) === todayKey).length;
  const vocabToday = (data.vocabularyAttempts || []).filter(a => keyOf(a?.at || a?.timestamp) === todayKey).length;
  const spellToday = (data.dailyJourney?.spellingAttempts || []).filter(a => !a?.skipped && keyOf(a?.firstSubmittedAt || a?.completedAt) === todayKey).length;
  const vocabMs = Number(data.dailyJourney?.vocabularyMs || 0) + Number(data.dailyJourney?.spellingMs || 0);
  const reviewGoal = Math.max(10, Math.min(40, (Number(summary.due || 0) + todayAttempts + vocabToday + spellToday) || 15));
  const reviewByCount = Math.round(((todayAttempts + vocabToday + spellToday) / reviewGoal) * 100);
  const reviewByTime = Math.round((vocabMs / (10 * 60000)) * 100);
  const reviewPct = Math.min(100, Math.max(reviewByCount, reviewByTime));

  const readDone = (data.dailyJourney?.readingDoneIds || []).length;
  const readTotal = Math.max(1, (data.dailyPack?.readings || data.readings || []).length);
  const maxScroll = Math.max(0, ...Object.values(data.readingScrollProgress || {}).map(v => Number(v?.pct ?? v ?? 0) || 0));
  const readingMs = Number(data.dailyJourney?.readingMs || 0);
  const readMarksToday = (data.readingMarks || []).filter(m => keyOf(m?.createdAt || m?.at) === todayKey).length;
  const inputByTime = Math.round((readingMs / (15 * 60000)) * 100);
  const inputPct = Math.min(100, Math.max(Math.round((readDone / readTotal) * 100), Math.round(maxScroll), inputByTime, readMarksToday ? 25 : 0));

  const retells = (data.readingRetellingAttempts || []).filter(a => keyOf(a?.firstSubmittedAt) === todayKey).length;
  const speechTrans = (data.speechTransferAttempts || []).filter(a => keyOf(a?.firstSubmittedAt) === todayKey).length;
  const outputMs = Number(data.dailyJourney?.speechMs || 0) + Number(data.dailyJourney?.transferMs || 0) + Number(data.dailyJourney?.complexLabMs || 0);
  const outputPct = Math.min(100, Math.max((retells + speechTrans) * 50, Math.round((outputMs / (10 * 60000)) * 100), Math.round((liveMinsToday / 25) * 100)));

  const overallPct = Math.round((reviewPct + inputPct + outputPct) / 3);
  return { reviewPct, inputPct, outputPct, overallPct, minsToday: liveMinsToday };
}

export function computeStreakMilestone(streak = 0) {
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  const landmarks = [7, 14, 30, 50, 75, 100, 150, 180, 250, 365, 500, 730, 1000];
  if (s > 0 && landmarks.includes(s)) {
    return { nextMilestone: s, daysToNext: 0, isMilestoneToday: true, badgeText: `${s}d milestone` };
  }
  const next = landmarks.find(m => m > s) || (Math.ceil((s + 1) / 100) * 100);
  const daysToNext = Math.max(1, next - s);
  return { nextMilestone: next, daysToNext, isMilestoneToday: false, badgeText: `${daysToNext}d to ${next}` };
}

export function buildRingNudgeCopy(metrics = {}, focusedKey = null) {
  const clamp = v => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
  const vals = {
    review: clamp(metrics.reviewPct),
    input: clamp(metrics.inputPct),
    output: clamp(metrics.outputPct)
  };
  const labels = { review: 'Review', input: 'Input', output: 'Output' };

  if (focusedKey && labels[focusedKey]) {
    const pct = vals[focusedKey];
    const lbl = labels[focusedKey];
    if (pct >= 100) {
      return { text: `${lbl} ring closed · 100% locked in`, actionKey: null, closed: true };
    }
    if (pct >= 50) {
      return { text: `${100 - pct}% left to close ${lbl} — tap to finish`, actionKey: focusedKey, closed: false };
    }
    return { text: `${lbl} at ${pct}% — tap to build momentum`, actionKey: focusedKey, closed: false };
  }

  const openRings = ['review', 'input', 'output']
    .map(k => ({ key: k, label: labels[k], pct: vals[k] }))
    .filter(r => r.pct < 100);

  if (openRings.length === 0) {
    return { text: 'All 3 rings closed today · Streak locked in', actionKey: null, closed: true };
  }

  // Koo & Fishbach Small-Area Hypothesis: prioritize the ring closest to closing (>=50%)
  const pastHalf = openRings.filter(r => r.pct >= 50).sort((a, b) => b.pct - a.pct);
  if (pastHalf.length > 0) {
    const top = pastHalf[0];
    return {
      text: `${100 - top.pct}% left to close ${top.label} — tap to finish`,
      actionKey: top.key,
      closed: false
    };
  }

  const next = openRings[0];
  return {
    text: next.pct > 0
      ? `${next.label} at ${next.pct}% — tap to continue`
      : `Start with ${next.label} to wake today's rings`,
    actionKey: next.key,
    closed: false
  };
}

function triggerRingCompleteBurst(stageEl) {
  if (typeof window === 'undefined' || !stageEl || typeof stageEl.animate !== 'function') return;
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch {}
  try {
    stageEl.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.045)', offset: 0.42 }, { transform: 'scale(1)' }],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    const colors = ['#fa114f', '#30d158', '#0a84ff', '#ff9f0a'];
    const count = 8;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = 'yd-ring-spark';
      dot.style.background = colors[i % colors.length];
      const rad = ((360 / count) * i * Math.PI) / 180;
      const dist = 54 + (i % 2) * 8;
      const tx = Math.cos(rad) * dist;
      const ty = Math.sin(rad) * dist;
      stageEl.appendChild(dot);
      const anim = dot.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0.95 },
          { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(1)`, opacity: 0.85, offset: 0.55 },
          { transform: `translate(calc(-50% + ${tx * 1.15}px), calc(-50% + ${ty * 1.15}px)) scale(0)`, opacity: 0 }
        ],
        { duration: 540, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
      );
      anim.onfinish = () => dot.remove();
    }
  } catch {}
}

function animatePctNumber(el, target) {
  const end = Math.max(0, Math.min(100, Math.round(Number(target) || 0)));
  if (!el) return;
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') {
    el.textContent = `${end}%`;
    return;
  }
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = `${end}%`;
      return;
    }
  } catch {}
  const from = Math.max(0, end - Math.min(28, end));
  const duration = 560;
  const t0 = performance.now();
  const step = now => {
    const progress = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${Math.round(from + (end - from) * eased)}%`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function createHomeRingsWidget(metrics = {}, weekDays = [], { streak = 0, totalDays = 0, historyDays14 = null, onRingAction = null } = {}) {
  if (typeof document === 'undefined') return null;
  const wrap = document.createElement('div');
  wrap.className = 'yd-rings-card';

  const revRaw = Math.max(0, Math.min(100, Math.round(Number(metrics.reviewPct || 0))));
  const inpRaw = Math.max(0, Math.min(100, Math.round(Number(metrics.inputPct || 0))));
  const outRaw = Math.max(0, Math.min(100, Math.round(Number(metrics.outputPct || 0))));
  const rev = Math.max(3, revRaw);
  const inp = Math.max(3, inpRaw);
  const out = Math.max(3, outRaw);
  const overall = Math.max(0, Math.min(100, Math.round(Number(metrics.overallPct ?? Math.round((revRaw + inpRaw + outRaw) / 3)))));

  const safeWeek = Array.isArray(weekDays) ? weekDays : [];
  const safe14 = Array.isArray(historyDays14) && historyDays14.length > 7 ? historyDays14 : null;
  const active7 = safeWeek.filter(d => Number(d?.mins || 0) > 0).length;
  const milestone = computeStreakMilestone(streak);

  // --- Band 1: Clean Single-Line Header ---
  const header = document.createElement('div');
  header.className = 'yd-rings-header';

  const titleCluster = document.createElement('div');
  titleCluster.className = 'yd-rings-title-cluster';
  const st = document.createElement('strong');
  st.className = 'yd-streak-main';
  st.textContent = `${streak}-day streak`;
  const sub = document.createElement('span');
  sub.className = 'yd-streak-sub';
  sub.textContent = `· ${totalDays} total`;
  titleCluster.append(st, sub);
  if (streak > 0 && milestone.badgeText) {
    const ms = document.createElement('span');
    ms.className = `yd-milestone-tag${milestone.isMilestoneToday ? ' is-hit' : ''}`;
    ms.textContent = milestone.isMilestoneToday ? `★ ${milestone.badgeText}` : milestone.badgeText;
    titleCluster.append(ms);
  }

  const rightHeader = document.createElement('div');
  rightHeader.className = 'yd-rings-header-right';
  const cp = document.createElement('span');
  cp.className = 'yd-consistency-pill';
  cp.textContent = `${active7}/${Math.max(1, safeWeek.length || 7)} wk`;
  rightHeader.append(cp);

  let rangeMode = '7d';
  let btn7d = null;
  let btn14d = null;
  if (safe14) {
    const seg = document.createElement('div');
    seg.className = 'yd-range-toggle';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Activity history range');
    btn7d = document.createElement('button');
    btn7d.type = 'button';
    btn7d.className = 'yd-range-btn is-active';
    btn7d.textContent = '7d';
    btn7d.setAttribute('aria-pressed', 'true');
    btn14d = document.createElement('button');
    btn14d.type = 'button';
    btn14d.className = 'yd-range-btn';
    btn14d.textContent = '14d';
    btn14d.setAttribute('aria-pressed', 'false');
    seg.append(btn7d, btn14d);
    rightHeader.append(seg);
  }
  header.append(titleCluster, rightHeader);

  // --- Band 2: Hero 3-Ring Cluster + Apple Fitness 3-Row Legend ---
  const heroRow = document.createElement('div');
  heroRow.className = 'yd-rings-hero-row';

  const stageBtn = document.createElement('button');
  stageBtn.type = 'button';
  stageBtn.className = 'yd-ring-stage';
  stageBtn.setAttribute('aria-label', `Today's 3-ring progress ${overall}%. Tap to cycle ring details.`);

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 120 120');
  svg.setAttribute('class', 'yd-activity-rings');
  svg.setAttribute('shape-rendering', 'geometricPrecision');
  svg.setAttribute('aria-hidden', 'true');

  const uid = Math.random().toString(36).slice(2, 7);
  const defs = document.createElementNS(svgNS, 'defs');
  const grads = [
    [`yd-g-rev-${uid}`, '#fa114f', '#ff6b8b'],
    [`yd-g-in-${uid}`, '#28cd41', '#7ef29d'],
    [`yd-g-out-${uid}`, '#0a84ff', '#64d2ff']
  ];
  for (const [id, c1, c2] of grads) {
    const lg = document.createElementNS(svgNS, 'linearGradient');
    lg.setAttribute('id', id);
    lg.setAttribute('gradientUnits', 'userSpaceOnUse');
    lg.setAttribute('x1', '12'); lg.setAttribute('y1', '12');
    lg.setAttribute('x2', '108'); lg.setAttribute('y2', '108');
    const s1 = document.createElementNS(svgNS, 'stop'); s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', c1);
    const s2 = document.createElementNS(svgNS, 'stop'); s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', c2);
    lg.append(s1, s2);
    defs.append(lg);
  }
  svg.append(defs);

  const ringsSpec = [
    { key: 'review', r: 49, track: '#fa114f', url: `url(#yd-g-rev-${uid})`, tipColor: '#ff6b8b', p: rev, raw: revRaw, delay: '0ms' },
    { key: 'input', r: 37, track: '#28cd41', url: `url(#yd-g-in-${uid})`, tipColor: '#7ef29d', p: inp, raw: inpRaw, delay: '80ms' },
    { key: 'output', r: 25, track: '#0a84ff', url: `url(#yd-g-out-${uid})`, tipColor: '#64d2ff', p: out, raw: outRaw, delay: '160ms' }
  ];

  const ringGroups = {};
  const arcEls = [];
  for (const ring of ringsSpec) {
    const grp = document.createElementNS(svgNS, 'g');
    grp.setAttribute('class', `yd-ring-group is-${ring.key}`);
    grp.setAttribute('data-ring', ring.key);

    const rot = document.createElementNS(svgNS, 'g');
    rot.setAttribute('transform', 'rotate(-90 60 60)');
    rot.setAttribute('fill', 'none');
    rot.setAttribute('stroke-width', '9.5');
    rot.setAttribute('stroke-linecap', 'round');

    const tr = document.createElementNS(svgNS, 'circle');
    tr.setAttribute('class', 'yd-ring-track');
    tr.setAttribute('cx', '60'); tr.setAttribute('cy', '60'); tr.setAttribute('r', String(ring.r));
    tr.setAttribute('stroke', ring.track);

    const arc = document.createElementNS(svgNS, 'circle');
    arc.setAttribute('class', 'yd-ring-arc');
    arc.setAttribute('cx', '60'); arc.setAttribute('cy', '60'); arc.setAttribute('r', String(ring.r));
    arc.setAttribute('stroke', ring.url);
    arc.setAttribute('pathLength', '100');
    arc.style.setProperty('--delay', ring.delay);
    arc.style.setProperty('--p', '0');
    arc.dataset.targetP = String(ring.p);
    rot.append(tr, arc);
    grp.append(rot);

    // Subtle Apple lap-over tip cue when ring is closed (>=98%) without expensive SVG <filter>
    if (ring.raw >= 98) {
      const tipShadow = document.createElementNS(svgNS, 'circle');
      tipShadow.setAttribute('class', 'yd-ring-tip-shadow');
      tipShadow.setAttribute('cx', '61.6');
      tipShadow.setAttribute('cy', String(60 - ring.r));
      tipShadow.setAttribute('r', '4.75');
      const tipCap = document.createElementNS(svgNS, 'circle');
      tipCap.setAttribute('class', 'yd-ring-tip-cap');
      tipCap.setAttribute('cx', '60');
      tipCap.setAttribute('cy', String(60 - ring.r));
      tipCap.setAttribute('r', '4.75');
      tipCap.setAttribute('fill', ring.tipColor);
      grp.append(tipShadow, tipCap);
    }

    svg.append(grp);
    ringGroups[ring.key] = grp;
    arcEls.push(arc);
  }

  const centerWrap = document.createElement('div');
  centerWrap.className = 'yd-ring-center-wrap';
  const centerPct = document.createElement('span');
  centerPct.className = 'yd-ring-center-pct';
  centerPct.textContent = `${overall}%`;
  const centerSub = document.createElement('span');
  centerSub.className = 'yd-ring-center-sub';
  centerSub.textContent = '';
  centerWrap.append(centerPct, centerSub);

  stageBtn.append(svg, centerWrap);

  // Trigger smooth spring sweep on mount (double rAF for iOS Safari)
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        for (const arc of arcEls) arc.style.setProperty('--p', arc.dataset.targetP || '0');
      });
    });
  } else {
    for (const arc of arcEls) arc.style.setProperty('--p', arc.dataset.targetP || '0');
  }
  animatePctNumber(centerPct, overall);
  if (overall >= 100) {
    setTimeout(() => triggerRingCompleteBurst(stageBtn), 480);
  }

  // Right: 3 clean unboxed Apple Fitness-style rows
  const rowsCol = document.createElement('div');
  rowsCol.className = 'yd-rings-rows';
  const rowDefs = [
    { key: 'review', cls: 'is-rev', icon: '↻', label: 'Review', val: revRaw },
    { key: 'input', cls: 'is-in', icon: '◫', label: 'Input', val: inpRaw },
    { key: 'output', cls: 'is-out', icon: '✦', label: 'Output', val: outRaw }
  ];
  const rowBtns = {};
  for (const r of rowDefs) {
    const rb = document.createElement('button');
    rb.type = 'button';
    rb.className = `yd-ring-row ${r.cls}${r.val >= 100 ? ' is-closed' : ''}`;
    rb.setAttribute('data-ring-key', r.key);
    rb.setAttribute('aria-pressed', 'false');

    const leftPart = document.createElement('span');
    leftPart.className = 'yd-ring-row-left';
    const dot = document.createElement('span');
    dot.className = `yd-ring-icon ${r.cls}`;
    dot.setAttribute('aria-hidden', 'true');
    dot.textContent = r.icon;
    const lbl = document.createElement('span');
    lbl.className = 'yd-ring-row-label';
    lbl.textContent = r.label;
    leftPart.append(dot, lbl);

    const rightPart = document.createElement('span');
    rightPart.className = 'yd-ring-row-right';
    const valSpan = document.createElement('span');
    valSpan.className = `yd-ring-row-val ${r.cls}`;
    valSpan.textContent = `${r.val}%`;
    const mark = document.createElement('span');
    mark.className = 'yd-ring-row-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = r.val >= 100 ? '✓' : '›';
    rightPart.append(valSpan, mark);

    rb.append(leftPart, rightPart);
    rowsCol.append(rb);
    rowBtns[r.key] = rb;
  }

  heroRow.append(stageBtn, rowsCol);

  // --- Goal-Gradient Action Nudge Bar ---
  const nudgeEl = document.createElement('button');
  nudgeEl.type = 'button';
  nudgeEl.className = 'yd-ring-nudge';
  nudgeEl.setAttribute('aria-live', 'polite');

  let focusedKey = null;
  let currentNudgeAction = null;

  const applyFocus = nextKey => {
    focusedKey = nextKey;
    if (focusedKey) {
      wrap.dataset.focus = focusedKey;
    } else {
      delete wrap.dataset.focus;
    }
    for (const r of rowDefs) {
      const isSelected = focusedKey === r.key;
      rowBtns[r.key].classList.toggle('is-selected', isSelected);
      rowBtns[r.key].setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    }
    if (focusedKey) {
      const found = rowDefs.find(x => x.key === focusedKey);
      centerPct.textContent = `${found ? found.val : overall}%`;
      centerSub.textContent = found ? found.label : '';
    } else {
      centerPct.textContent = `${overall}%`;
      centerSub.textContent = '';
    }
    const nudge = buildRingNudgeCopy({ reviewPct: revRaw, inputPct: inpRaw, outputPct: outRaw }, focusedKey);
    currentNudgeAction = nudge.actionKey;
    nudgeEl.textContent = nudge.text;
    nudgeEl.classList.toggle('is-closed', Boolean(nudge.closed));
    nudgeEl.classList.toggle('is-actionable', Boolean(nudge.actionKey && typeof onRingAction === 'function'));
    nudgeEl.disabled = !(nudge.actionKey && typeof onRingAction === 'function');
  };

  for (const r of rowDefs) {
    rowBtns[r.key].addEventListener('click', () => {
      applyFocus(focusedKey === r.key ? null : r.key);
    });
  }
  stageBtn.addEventListener('click', () => {
    const order = ['review', 'input', 'output', null];
    if (!focusedKey) {
      const firstOpen = rowDefs.find(r => r.val < 100);
      applyFocus(firstOpen ? firstOpen.key : 'review');
      return;
    }
    const idx = order.indexOf(focusedKey);
    applyFocus(order[(idx + 1) % order.length]);
  });
  nudgeEl.addEventListener('click', () => {
    if (currentNudgeAction && typeof onRingAction === 'function') {
      onRingAction(currentNudgeAction);
    }
  });
  applyFocus(null);

  // --- Band 3: Full-Width 7d / 14d Interactive Strip + Inline Day Detail Tray ---
  const stripSection = document.createElement('div');
  stripSection.className = 'yd-strip-section';

  const row = document.createElement('div');
  row.className = 'yd-week-micro-row';

  const drawer = document.createElement('div');
  drawer.className = 'yd-day-drawer';
  drawer.setAttribute('aria-live', 'polite');
  drawer.hidden = true;

  let selectedDateKey = null;

  const renderDrawer = dayObj => {
    if (!dayObj) {
      drawer.hidden = true;
      drawer.textContent = '';
      return;
    }
    drawer.hidden = false;
    drawer.textContent = '';
    const left = document.createElement('span');
    left.className = 'yd-drawer-date';
    const niceDate = dayObj.today ? 'Today' : (dayObj.shortDate || dayObj.dateKey || dayObj.label);
    left.textContent = `${niceDate} · ${Number(dayObj.mins || 0)} min`;

    const right = document.createElement('span');
    right.className = 'yd-drawer-stats';
    if (dayObj.today) {
      right.textContent = `Rev ${revRaw}% · In ${inpRaw}% · Out ${outRaw}%`;
    } else if (Number(dayObj.mins || 0) > 0) {
      const ev = Number(dayObj.events || 0);
      right.textContent = ev > 0 ? `${ev} actions · Active day` : 'Active study day';
    } else {
      right.textContent = 'Rest day';
    }
    drawer.append(left, right);
  };

  const renderStrip = () => {
    row.textContent = '';
    const days = rangeMode === '14d' && safe14 ? safe14 : safeWeek;
    row.classList.toggle('is-14d', rangeMode === '14d' && Boolean(safe14));
    const activeCount = days.filter(d => Number(d?.mins || 0) > 0).length;
    cp.textContent = rangeMode === '14d' && safe14
      ? `${activeCount}/${days.length} · 14d`
      : `${active7}/${Math.max(1, safeWeek.length || 7)} wk`;

    for (const d of days) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'yd-micro-day';
      if (d.today) cell.dataset.today = '1';
      if (selectedDateKey && selectedDateKey === d.dateKey) cell.classList.add('is-selected');
      cell.setAttribute('aria-pressed', selectedDateKey === d.dateKey ? 'true' : 'false');

      // Honest Today ring: reflects live overall% instead of falsely showing solid 100%
      const rawPct = d.today
        ? overall
        : (Number(d.mins || 0) > 0 ? Math.min(100, Math.max(25, Math.round((Number(d.mins || 0) / 20) * 100))) : 0);

      cell.setAttribute('aria-label', `${d.today ? 'Today' : (d.dateKey || d.label)}: ${Number(d.mins || 0)} min, ${rawPct}%`);

      const ringDot = document.createElement('span');
      ringDot.className = `yd-micro-ring${rawPct >= 100 ? ' is-full' : rawPct > 0 ? ' is-part' : ' is-empty'}`;
      ringDot.style.setProperty('--p', String(rawPct));
      ringDot.setAttribute('aria-hidden', 'true');

      const glyph = document.createElement('span');
      glyph.className = 'yd-micro-glyph';
      glyph.textContent = rawPct >= 100 ? '✓' : rawPct > 0 ? '•' : '';
      ringDot.append(glyph);

      const lb = document.createElement('span');
      lb.className = 'yd-micro-label';
      lb.textContent = d.label;

      cell.append(ringDot, lb);
      cell.addEventListener('click', () => {
        if (selectedDateKey === d.dateKey) {
          selectedDateKey = null;
          renderDrawer(null);
        } else {
          selectedDateKey = d.dateKey;
          renderDrawer(d);
        }
        renderStrip();
      });
      row.append(cell);
    }
  };

  if (btn7d && btn14d) {
    btn7d.addEventListener('click', () => {
      if (rangeMode === '7d') return;
      rangeMode = '7d';
      btn7d.classList.add('is-active'); btn7d.setAttribute('aria-pressed', 'true');
      btn14d.classList.remove('is-active'); btn14d.setAttribute('aria-pressed', 'false');
      selectedDateKey = null;
      renderDrawer(null);
      renderStrip();
    });
    btn14d.addEventListener('click', () => {
      if (rangeMode === '14d') return;
      rangeMode = '14d';
      btn14d.classList.add('is-active'); btn14d.setAttribute('aria-pressed', 'true');
      btn7d.classList.remove('is-active'); btn7d.setAttribute('aria-pressed', 'false');
      selectedDateKey = null;
      renderDrawer(null);
      renderStrip();
    });
  }

  renderStrip();
  stripSection.append(row, drawer);

  wrap.append(header, heroRow, nudgeEl, stripSection);
  return wrap;
}

// ---------------------------------------------------------------------------
// 5. Progress Page: Past-to-Future Split Heatmap + FSRS Stability Curve
// ---------------------------------------------------------------------------
export function buildPastFutureHeatmapCells(data = {}, dateKeyFn = null, { pastDays = 63, futureDays = 14 } = {}) {
  const today = new Date();
  const keyOf = d => (dateKeyFn ? dateKeyFn(d) : bjtDateKeyFallback(d));
  const todayKey = keyOf(today);

  const actMap = collectDailyStudyActivityMap(data, dateKeyFn);
  const pastMap = new Map();
  for (const [dk, rec] of actMap.entries()) {
    const mins = Math.round(rec.ms / 60000);
    const score = Math.max(rec.events, mins, rec.ms > 0 ? 1 : 0);
    if (score > 0) pastMap.set(dk, score);
  }

  const futureMap = new Map();
  const fsrsEntries = Object.values(data.fsrsState || {});
  const allItems = [...(data.items || []), ...fsrsEntries];
  for (const it of allItems) {
    const dueVal = it?.dueMs ?? it?.nextReview ?? it?.dueAt ?? it?.due;
    if (!dueVal) continue;
    const dt = new Date(dueVal);
    if (Number.isNaN(dt.getTime())) continue;
    const dk = keyOf(dt);
    if (dk > todayKey) futureMap.set(dk, (futureMap.get(dk) || 0) + 1);
  }

  const toLvl = n => (n <= 0 ? 0 : n <= 5 ? 1 : n <= 15 ? 2 : n <= 35 ? 3 : 4);
  const cells = [];
  for (let i = pastDays - 1; i >= 0; i--) {
    const dt = new Date(today.getTime() - i * 86400000);
    const dk = keyOf(dt);
    const cnt = pastMap.get(dk) || 0;
    cells.push({ date: dk, count: cnt, kind: 'past', lvl: toLvl(cnt), today: dk === todayKey });
  }
  for (let i = 1; i <= futureDays; i++) {
    const dt = new Date(today.getTime() + i * 86400000);
    const dk = keyOf(dt);
    const cnt = futureMap.get(dk) || 0;
    cells.push({ date: dk, count: cnt, kind: 'future', lvl: toLvl(cnt), today: false });
  }
  return cells;
}

export function computeFsrsStabilityTiers(data = {}) {
  const fsrsVals = Object.values(data.fsrsState || {});
  let mastered = 0, consolidating = 0, shortTerm = 0;
  const stabilities = [];
  for (const card of fsrsVals) {
    const s = Number(card?.s ?? card?.stability ?? 0);
    if (s <= 0) continue;
    stabilities.push(s);
    if (s >= 30) mastered++;
    else if (s >= 7) consolidating++;
    else shortTerm++;
  }
  if (!stabilities.length) {
    for (const it of (data.items || [])) {
      if (it.status === 'K') { mastered++; stabilities.push(30); }
      else if (it.status === 'V') { consolidating++; stabilities.push(10); }
      else if (it.status === 'N') { shortTerm++; stabilities.push(2); }
    }
  }
  const total = Math.max(1, mastered + consolidating + shortTerm);
  stabilities.sort((a, b) => a - b);
  const medianStability = stabilities.length ? stabilities[Math.floor(stabilities.length / 2)] : 14;
  return {
    mastered,
    consolidating,
    shortTerm,
    total: mastered + consolidating + shortTerm,
    masteredPct: Math.round((mastered / total) * 100),
    consolidatingPct: Math.round((consolidating / total) * 100),
    shortTermPct: Math.round((shortTerm / total) * 100),
    medianStability: Math.round(medianStability * 10) / 10
  };
}

export function createProgressFlagshipAnalytics(data = {}, dateKeyFn = null) {
  if (typeof document === 'undefined') return null;
  const frag = document.createDocumentFragment();

  // Card A: Past + Future 14-Day Split Heatmap
  const hmCard = document.createElement('section');
  hmCard.className = 'panel yd-flagship-card';
  const hmHead = document.createElement('div');
  hmHead.className = 'yd-hm-head';
  const hmTitle = document.createElement('strong');
  hmTitle.textContent = 'Study Heatmap + 14-Day FSRS Load';
  const hmDetail = document.createElement('span');
  hmDetail.className = 'yd-hm-detail';
  hmDetail.textContent = 'Tap any date for details';
  hmHead.append(hmTitle, hmDetail);

  const cells = buildPastFutureHeatmapCells(data, dateKeyFn);
  const scrollWrap = document.createElement('div');
  scrollWrap.className = 'yd-hm-scroll';
  const grid = document.createElement('div');
  grid.className = 'yd-hm-grid';
  grid.setAttribute('role', 'grid');

  cells.forEach((c, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'yd-hm-cell';
    b.dataset.i = String(idx);
    b.dataset.kind = c.kind;
    b.dataset.lvl = String(c.lvl);
    if (c.today) b.dataset.today = '1';
    b.setAttribute('aria-label', `${c.date}: ${c.count}`);
    grid.append(b);
  });
  grid.addEventListener('click', e => {
    const btnEl = e.target.closest('.yd-hm-cell');
    if (!btnEl) return;
    const c = cells[Number(btnEl.dataset.i)];
    if (!c) return;
    hmDetail.textContent = `${c.date} · ${c.count} ${c.kind === 'future' ? 'cards due' : 'study sessions'}`;
  });
  scrollWrap.append(grid);

  const hmLegend = document.createElement('div');
  hmLegend.className = 'yd-hm-legend tiny';
  hmLegend.textContent = 'Green: completed · Slate: 14-day due forecast · Gold border: today';
  hmCard.append(hmHead, scrollWrap, hmLegend);
  setTimeout(() => { try { scrollWrap.scrollLeft = scrollWrap.scrollWidth; } catch {} }, 30);

  // Card B: FSRS Stability Tiers + Retention Curve Sparkline
  const st = computeFsrsStabilityTiers(data);
  const stCard = document.createElement('section');
  stCard.className = 'panel yd-flagship-card';
  const stHead = document.createElement('div');
  stHead.className = 'yd-hm-head';
  const stTitle = document.createElement('strong');
  stTitle.textContent = 'FSRS Memory Stability Distribution';
  const stBadge = document.createElement('span');
  stBadge.className = 'yd-consistency-pill';
  stBadge.textContent = `Median half-life ${st.medianStability}d`;
  stHead.append(stTitle, stBadge);

  const tierBar = document.createElement('div');
  tierBar.className = 'yd-tier-bar';
  const s1 = document.createElement('span'); s1.className = 'is-master'; s1.style.width = `${st.masteredPct}%`;
  const s2 = document.createElement('span'); s2.className = 'is-mid'; s2.style.width = `${st.consolidatingPct}%`;
  const s3 = document.createElement('span'); s3.className = 'is-new'; s3.style.width = `${st.shortTermPct}%`;
  tierBar.append(s1, s2, s3);

  const tierLegend = document.createElement('div');
  tierLegend.className = 'yd-tier-legend';
  tierLegend.innerHTML =
    `<span><i class="yd-dot is-master"></i>Mastered ≥30d (${st.mastered})</span>` +
    `<span><i class="yd-dot is-mid"></i>Consolidating 7–30d (${st.consolidating})</span>` +
    `<span><i class="yd-dot is-new"></i>Short-term &lt;7d (${st.shortTerm})</span>`;

  // Pure SVG Forgetting Curve
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'yd-fsrs-curve');
  svg.setAttribute('viewBox', '0 0 260 72');
  svg.setAttribute('aria-label', 'FSRS memory retention curve');

  const targetLine = document.createElementNS(svgNS, 'line');
  targetLine.setAttribute('x1', '0'); targetLine.setAttribute('y1', '14');
  targetLine.setAttribute('x2', '260'); targetLine.setAttribute('y2', '14');
  targetLine.setAttribute('class', 'yd-fsrs-target-line');

  const targetLbl = document.createElementNS(svgNS, 'text');
  targetLbl.setAttribute('x', '256'); targetLbl.setAttribute('y', '11');
  targetLbl.setAttribute('text-anchor', 'end');
  targetLbl.setAttribute('class', 'yd-fsrs-svg-note');
  targetLbl.textContent = '90% target retention';

  const W = 260, H = 68, horizon = Math.max(30, Math.min(90, Math.round(st.medianStability * 2.5)));
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const t = (i / 28) * horizon;
    const R = computeFsrsRetrievability(t, st.medianStability);
    const x = (i / 28) * W;
    const y = H - (R * (H - 8));
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const lineD = `M ${pts.join(' L ')}`;
  const area = document.createElementNS(svgNS, 'path');
  area.setAttribute('class', 'yd-fsrs-curve-area');
  area.setAttribute('d', `${lineD} L ${W},${H} L 0,${H} Z`);

  const line = document.createElementNS(svgNS, 'path');
  line.setAttribute('class', 'yd-fsrs-curve-line');
  line.setAttribute('d', lineD);

  svg.append(targetLine, targetLbl, area, line);
  stCard.append(stHead, tierBar, tierLegend, svg);

  frag.append(hmCard, stCard);
  return frag;
}

// ---------------------------------------------------------------------------
// 6. Zero-Backend CORS Learner Dictionary Enricher (Datamuse + Tatoeba + Deep Links)
// ---------------------------------------------------------------------------
const ENRICH_CACHE_KEY = 'yandao_dict_enrich_v21';
const STOPWORDS = new Set(['the','a','an','of','to','in','is','it','for','on','with','as','at','by','from','that','this','be','or','and','are','was','were','not','but','have','has','had']);

export function buildFullLearnerDictionaryLinks(word = '') {
  const clean = String(word || '').trim();
  if (!clean) return {};
  const enc = encodeURIComponent(clean);
  const slug = clean.toLowerCase().replace(/\s+/g, '-');
  return {
    oxford: `https://www.oxfordlearnersdictionaries.com/search/english/?q=${enc}`,
    longman: `https://www.ldoceonline.com/search/english/direct/?q=${enc}`,
    cambridge: `https://dictionary.cambridge.org/search/direct/?datasetsearch=english&q=${enc}`,
    collocation: `https://www.freecollocation.com/search?word=${enc}`,
    youglish: `https://youglish.com/pronounce/${enc}/english`,
    collins: `https://www.collinsdictionary.com/dictionary/english/${encodeURIComponent(slug)}`
  };
}

function readEnrichCache(word) {
  try {
    const raw = localStorage.getItem(ENRICH_CACHE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return obj[word.toLowerCase()] || null;
  } catch { return null; }
}

function writeEnrichCache(word, payload) {
  try {
    const raw = localStorage.getItem(ENRICH_CACHE_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    const keys = Object.keys(obj);
    if (keys.length > 180) {
      delete obj[keys[0]];
    }
    obj[word.toLowerCase()] = payload;
    localStorage.setItem(ENRICH_CACHE_KEY, JSON.stringify(obj));
  } catch {}
}

export function classifyZipfFrequency(perMillion = 0) {
  const f = Number(perMillion || 0);
  if (!Number.isFinite(f) || f <= 0) return '';
  const zipf = Math.log10(f * 1000);
  if (zipf >= 5.2) return 'Core A1-B1';
  if (zipf >= 4.0) return 'Common B2';
  if (zipf >= 2.8) return 'Academic C1';
  return 'Advanced C2';
}

export async function fetchEnrichedDictionaryExtras(word = '', { fetchImpl = (typeof fetch === 'function' ? fetch : null) } = {}) {
  const clean = String(word || '').trim().toLowerCase();
  if (!clean || clean.length > 32 || !fetchImpl) return null;
  const cached = readEnrichCache(clean);
  if (cached) return cached;

  const enc = encodeURIComponent(clean);
  const isSingle = !clean.includes(' ');
  const reqs = [
    fetchImpl(`https://api.datamuse.com/words?sp=${enc}&md=fsp&ipa=1&max=1`).then(r => r.ok ? r.json() : null).catch(() => null),
    isSingle ? fetchImpl(`https://api.datamuse.com/words?rel_jjb=${enc}&md=f&max=8`).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null),
    isSingle ? fetchImpl(`https://api.datamuse.com/words?rel_syn=${enc}&max=6`).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null),
    fetchImpl(`https://api.tatoeba.org/v1/sentences?lang=eng&q=${enc}&sort=relevance&word_count=7-18&is_unapproved=no&limit=2`).then(r => r.ok ? r.json() : null).catch(() => null)
  ];

  const [profileRes, colRes, synRes, tatRes] = await Promise.allSettled(reqs);
  const profile = profileRes.status === 'fulfilled' && Array.isArray(profileRes.value) ? profileRes.value[0] : null;
  const tags = Array.isArray(profile?.tags) ? profile.tags : [];
  const freqTag = tags.find(t => String(t).startsWith('f:'));
  const freqVal = freqTag ? Number(freqTag.slice(2)) : 0;
  const freqTier = classifyZipfFrequency(freqVal);
  const syllables = Number(profile?.numSyllables || 0) || splitWordSyllables(clean).length;

  const collocations = (colRes.status === 'fulfilled' && Array.isArray(colRes.value) ? colRes.value : [])
    .map(x => String(x?.word || '').trim())
    .filter(w => w && w.length > 2 && !STOPWORDS.has(w.toLowerCase()))
    .slice(0, 5)
    .map(adj => `${adj} ${clean}`);

  const synonyms = (synRes.status === 'fulfilled' && Array.isArray(synRes.value) ? synRes.value : [])
    .map(x => String(x?.word || '').trim())
    .filter(Boolean)
    .slice(0, 5);

  const tatList = tatRes.status === 'fulfilled' ? (tatRes.value?.data || tatRes.value?.results || []) : [];
  const sentences = (Array.isArray(tatList) ? tatList : [])
    .map(row => String(row?.text || '').trim())
    .filter(s => s && s.length <= 160)
    .slice(0, 2);

  const result = { word: clean, syllables, freqTier, collocations, synonyms, sentences };
  if (freqTier || collocations.length || synonyms.length || sentences.length) {
    writeEnrichCache(clean, result);
  }
  return result;
}

// ---------------------------------------------------------------------------
// 7. Reading Word-Status Coloring (LinguaCafe / Lute v3) & Coverage HUD
// ---------------------------------------------------------------------------
export function buildWordStatusLookup(data = {}) {
  const known = new Set();
  const learning = new Set();
  const mastered = Array.isArray(data.masteredVocabWords)
    ? data.masteredVocabWords
    : Object.keys(data.masteredVocabWords || {});
  mastered.forEach(w => known.add(String(w || '').trim().toLowerCase()));
  for (const it of (data.items || [])) {
    if (it?.kind !== 'word') continue;
    const w = String(it.target || '').trim().toLowerCase();
    if (!w) continue;
    if (it.status === 'K') known.add(w);
    else if (it.status === 'V' || it.status === 'N') learning.add(w);
  }
  for (const mk of (data.readingMarks || [])) {
    const w = String(mk?.word || mk?.text || '').trim().toLowerCase();
    if (w && !known.has(w)) learning.add(w);
  }
  return { known, learning };
}

export function computePassageStatusStats(text = '', { known = new Set(), learning = new Set() } = {}) {
  const words = String(text || '').replace(/\*\*/g, '').match(/[A-Za-z][A-Za-z'-]{2,}/g) || [];
  const unique = new Set(words.map(w => w.toLowerCase()));
  let knownCount = 0, learningCount = 0, unknownWords = [];
  for (const w of unique) {
    if (STOPWORDS.has(w) || known.has(w)) knownCount++;
    else if (learning.has(w)) learningCount++;
    else unknownWords.push(w);
  }
  const total = Math.max(1, unique.size);
  const coveragePct = Math.round(((knownCount) / total) * 100);
  return { totalUnique: unique.size, knownCount, learningCount, unknownCount: unknownWords.length, unknownWords, coveragePct };
}

export function createReadingCoverageHud(stats = {}, { onMarkRestKnown = null, showStatusCue = false, onToggleStatusCue = null } = {}) {
  if (typeof document === 'undefined') return null;
  const bar = document.createElement('details');
  bar.className = 'yd-read-hud yd-read-hud-drawer';
  bar.open = Boolean(showStatusCue);

  const summary = document.createElement('summary');
  summary.className = 'yd-read-hud-summary';
  summary.textContent = `Word Coverage · ${stats.coveragePct || 0}% tracked · ${stats.learningCount || 0} reviewing`;
  bar.append(summary);

  const body = document.createElement('div');
  body.className = 'yd-read-hud-body';

  const actions = document.createElement('div');
  actions.className = 'yd-read-hud-actions';

  if (typeof onToggleStatusCue === 'function') {
    const cueBtn = document.createElement('button');
    cueBtn.type = 'button';
    cueBtn.className = showStatusCue ? 'yd-hud-chip is-on' : 'yd-hud-chip';
    cueBtn.textContent = showStatusCue ? 'Status Highlight: On' : 'Status Highlight: Off';
    cueBtn.addEventListener('click', onToggleStatusCue);
    actions.append(cueBtn);
  }
  if (typeof onMarkRestKnown === 'function' && (stats.unknownCount || 0) > 0) {
    const markBtn = document.createElement('button');
    markBtn.type = 'button';
    markBtn.className = 'yd-hud-chip';
    markBtn.textContent = `Mark ${stats.unknownCount} Unmarked Known`;
    markBtn.addEventListener('click', onMarkRestKnown);
    actions.append(markBtn);
  }

  const track = document.createElement('div');
  track.className = 'yd-read-hud-track';
  const fill = document.createElement('div');
  fill.className = 'yd-read-hud-fill';
  fill.style.width = `${Math.max(4, Math.min(100, stats.coveragePct || 0))}%`;
  track.append(fill);

  body.append(actions, track);
  bar.append(body);
  return bar;
}

// ---------------------------------------------------------------------------
// 8. Client-Side Output Richness Diagnostics (MTLD, AWL, Repetition, Fillers)
//    & Word-Level Sentence Upgrade Diff Visualizer
// ---------------------------------------------------------------------------
const CORE_AWL_SET = new Set([
  'achieve','acquire','adapt','adequate','adjust','advocate','allocate','alter','alternative','ambiguous',
  'analyze','analyse','annual','anticipate','apparent','approach','appropriate','approximate','arbitrary','aspect',
  'assess','assign','assist','assume','assure','attain','attitude','attribute','authority','automate',
  'available','aware','benefit','bias','capable','capacity','category','cease','challenge','channel',
  'circumstance','clarify','coherent','coincide','collapse','colleague','commence','comment','commit','communicate',
  'community','compatible','compensate','compile','complement','complex','component','comprehensive','comprise','conceive',
  'concentrate','concept','conclude','concurrent','conduct','confer','confine','confirm','conflict','conform',
  'consent','consequent','considerable','consist','constant','constitute','constrain','construct','consult','consume',
  'contemporary','context','contradict','contrary','contrast','contribute','controversy','convene','converse','convert',
  'convince','cooperate','coordinate','core','corporate','correspond','criteria','crucial','culture','currency',
  'cycle','data','debate','decade','decline','deduce','define','definite','demonstrate','denote',
  'deny','depress','derive','design','despite','detect','deviate','device','devote','differentiate',
  'dimension','diminish','discrete','discriminate','displace','display','dispose','distinct','distort','distribute',
  'diverse','domain','domestic','dominate','draft','drama','duration','dynamic','economy','eliminate',
  'emerge','emphasis','empirical','enable','encounter','energy','enforce','enhance','enormous','ensure',
  'entity','environment','equate','equip','equivalent','erode','establish','estate','estimate','ethic',
  'ethnic','evaluate','eventual','evident','evolve','exceed','exclude','exhibit','expand','expert',
  'explicit','exploit','export','expose','external','extract','facilitate','factor','feature','federal',
  'file','final','finance','finite','flexible','fluctuate','focus','format','formula','forthcoming',
  'foundation','framework','function','fundamental','furthermore','gender','generate','generation','globe','goal',
  'grade','grant','guarantee','guideline','hence','hierarchy','highlight','hypothesis','identical','identify',
  'ideology','ignorant','illustrate','image','immigrate','impact','implement','implicate','implicit','imply',
  'impose','incentive','incidence','incline','income','incorporate','index','indicate','individual','induce',
  'inevitable','infer','infrastructure','inherent','inhibit','initial','initiate','injure','innovate','input',
  'insert','insight','inspect','instance','institute','instruct','integral','integrate','integrity','intelligence',
  'intense','interact','intermediate','internal','interpret','interval','intervene','intrinsic','invest','investigate',
  'invoke','involve','isolate','issue','item','job','journal','justify','label','labor','labour',
  'layer','lecture','legal','legislate','levy','liberal','license','likewise','link','locate',
  'logic','maintain','major','manipulate','manual','margin','mature','maximize','mechanism','media',
  'mediate','medical','medium','mental','method','migrate','military','minimal','minimize','minimum',
  'ministry','minor','mode','modify','monitor','motive','mutual','negate','network','neutral',
  'nevertheless','nonetheless','norm','normal','notion','notwithstanding','nuclear','objective','obtain','obvious',
  'occupy','occur','odd','offset','ongoing','option','orient','outcome','output','overall',
  'overlap','overseas','panel','paradigm','paragraph','parallel','parameter','participate','partner','passive',
  'perceive','percent','period','persist','perspective','phase','phenomenon','philosophy','physical','plus',
  'policy','portion','pose','positive','potential','practitioner','precede','precise','predict','predominant',
  'preliminary','presume','previous','primary','prime','principal','principle','prior','priority','proceed',
  'process','professional','prohibit','project','promote','proportion','prospect','protocol','psychology','publication',
  'publish','purchase','pursue','qualitative','quote','radical','random','range','ratio','rational',
  'react','recover','refine','regime','region','register','regulate','reinforce','reject','relax',
  'release','relevant','reluctance','rely','remove','require','research','reside','resolve','resource',
  'respond','restore','restrain','restrict','retain','reveal','revenue','reverse','revise','revolution',
  'rigid','role','route','scenario','schedule','scheme','scope','section','sector','secure',
  'seek','select','sequence','series','sex','shift','significant','similar','simulate','site',
  'so-called','sole','somewhat','source','specific','specify','sphere','stable','statistic','status',
  'straightforward','strategy','stress','structure','style','submit','subordinate','subsequent','subsidy','substitute',
  'successor','sufficient','sum','summary','supplement','survey','survive','suspend','sustain','symbol',
  'tape','target','task','team','technical','technique','technology','temporary','tense','terminate',
  'text','theme','theory','thereby','thesis','topic','trace','tradition','transfer','transform',
  'transit','transmit','transport','trend','trigger','ultimate','undergo','underlie','undertake','uniform',
  'unify','unique','utilize','valid','vary','vehicle','version','via','violate','virtual',
  'visible','vision','visual','volume','voluntary','welfare','whereas','whereby','widespread'
]);

const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|you know|basically|actually|kind of|sort of)\b/gi;

export function computeMtld(tokens = [], threshold = 0.72) {
  if (!Array.isArray(tokens) || tokens.length < 30) return null;
  const runPass = arr => {
    let factors = 0, count = 0;
    const seen = new Set();
    for (const w of arr) {
      count++;
      seen.add(w);
      if (seen.size / count <= threshold) {
        factors++;
        count = 0;
        seen.clear();
      }
    }
    if (count > 0) {
      const ttr = seen.size / count;
      factors += (1 - ttr) / (1 - threshold);
    }
    return factors > 0 ? arr.length / factors : arr.length;
  };
  const fwd = runPass(tokens);
  const rev = runPass([...tokens].reverse());
  return Math.round(((fwd + rev) / 2) * 10) / 10;
}

export function analyzeOutputRichness(text = '') {
  const raw = String(text || '');
  const tokens = (raw.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []);
  const wordCount = tokens.length;
  const uniqueCount = new Set(tokens).size;
  const ttrPct = wordCount ? Math.round((uniqueCount / wordCount) * 100) : 0;
  const mtld = computeMtld(tokens);

  const awlHits = [...new Set(tokens.filter(t => CORE_AWL_SET.has(t)))];
  const fillers = (raw.match(FILLER_REGEX) || []).length;

  const freq = new Map();
  for (const t of tokens) {
    if (t.length <= 3 || STOPWORDS.has(t)) continue;
    freq.set(t, (freq.get(t) || 0) + 1);
  }
  const overused = [...freq.entries()]
    .filter(([, cnt]) => cnt >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([w, cnt]) => `${w}×${cnt}`);

  return { wordCount, uniqueCount, ttrPct, mtld, awlHits, fillers, overused };
}

export function computeWordUpgradeDiff(original = '', upgraded = '') {
  const a = String(original || '').trim().split(/\s+/).filter(Boolean);
  const b = String(upgraded || '').trim().split(/\s+/).filter(Boolean);
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i].toLowerCase() === b[j].toLowerCase()) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i].toLowerCase() === b[j].toLowerCase()) {
      ops.push({ type: 'eq', text: b[j] });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: 'del', text: a[i++] });
    } else {
      ops.push({ type: 'ins', text: b[j++] });
    }
  }
  while (i < m) ops.push({ type: 'del', text: a[i++] });
  while (j < n) ops.push({ type: 'ins', text: b[j++] });
  return ops;
}

export function createUpgradeDiffCard(original = '', upgraded = '') {
  if (typeof document === 'undefined') return null;
  if (!String(original || '').trim() || !String(upgraded || '').trim()) return null;
  const ops = computeWordUpgradeDiff(original, upgraded);
  const box = document.createElement('div');
  box.className = 'yd-diff-card';

  const head = document.createElement('div');
  head.className = 'yd-diff-head';
  const title = document.createElement('span');
  title.className = 'tiny';
  title.textContent = '✨ Word-Level Upgrade Diff (red: cut → green: add)';
  let masked = false;
  const maskBtn = document.createElement('button');
  maskBtn.type = 'button';
  maskBtn.className = 'yd-hud-chip';
  maskBtn.textContent = 'Mask upgrades to recall';

  const body = document.createElement('div');
  body.className = 'yd-diff-body';
  const renderOps = () => {
    body.replaceChildren();
    ops.forEach((op, idx) => {
      if (idx > 0) body.append(document.createTextNode(' '));
      if (op.type === 'eq') {
        body.append(document.createTextNode(op.text));
      } else if (op.type === 'del') {
        const d = document.createElement('del');
        d.className = 'yd-diff-del';
        d.textContent = op.text;
        body.append(d);
      } else {
        const ins = document.createElement('ins');
        ins.className = masked ? 'yd-diff-ins is-masked' : 'yd-diff-ins';
        ins.textContent = masked ? '_____' : op.text;
        ins.title = masked ? 'Tap to reveal upgrade' : '';
        if (masked) {
          ins.addEventListener('click', () => {
            ins.classList.remove('is-masked');
            ins.textContent = op.text;
          }, { once: true });
        }
        body.append(ins);
      }
    });
  };
  maskBtn.addEventListener('click', () => {
    masked = !masked;
    maskBtn.textContent = masked ? 'Reveal all upgrades' : 'Mask upgrades to recall';
    renderOps();
  });
  renderOps();
  head.append(title, maskBtn);
  box.append(head, body);
  return box;
}

// ---------------------------------------------------------------------------
// 9. Vaul-Style Swipe-to-Dismiss Bottom Sheet & iOS Tactile Press Physics
// ---------------------------------------------------------------------------
export function bindSwipeToDismissSheet(panelEl, onDismiss) {
  if (!panelEl || typeof onDismiss !== 'function') return;
  if (panelEl.dataset.ydSwipeBound === '1') return;
  panelEl.dataset.ydSwipeBound = '1';

  // Insert native iOS grabber handle at top
  if (!panelEl.querySelector('.yd-sheet-grabber')) {
    const grabber = document.createElement('div');
    grabber.className = 'yd-sheet-grabber';
    grabber.setAttribute('aria-hidden', 'true');
    panelEl.prepend(grabber);
  }

  let startY = 0, lastY = 0, lastT = 0, dy = 0, dragging = false;

  const onStart = e => {
    if (e.target?.closest?.('button, a, input, textarea, select, label')) return;
    const touch = e.touches ? e.touches[0] : e;
    const inGrabber = Boolean(e.target?.closest?.('.yd-sheet-grabber, .journey-flow-top, .reading-popover-head'));
    if (!inGrabber && panelEl.scrollTop > 2) return;
    startY = lastY = touch.clientY;
    lastT = performance.now();
    dy = 0;
    dragging = true;
    panelEl.style.transition = 'none';
  };

  const onMove = e => {
    if (!dragging) return;
    const touch = e.touches ? e.touches[0] : e;
    dy = touch.clientY - startY;
    if (dy <= 0) {
      dragging = false;
      panelEl.style.transform = '';
      return;
    }
    if (dy <= 8) return;
    if (e.cancelable) e.preventDefault();
    panelEl.style.transform = `translate3d(0, ${dy}px, 0)`;
    lastY = touch.clientY;
    lastT = performance.now();
  };

  const onEnd = () => {
    if (!dragging) return;
    dragging = false;
    const dt = Math.max(1, performance.now() - lastT);
    const velocity = dy > 0 ? (lastY - startY) / dt : 0;
    const threshold = Math.max(70, (panelEl.offsetHeight || 260) * 0.28);
    panelEl.style.transition = '';
    if (dy > threshold || velocity > 0.55) {
      panelEl.style.transform = 'translate3d(0, 100%, 0)';
      setTimeout(() => {
        panelEl.style.transform = '';
        onDismiss();
      }, 180);
    } else {
      panelEl.style.transform = '';
    }
  };

  panelEl.addEventListener('touchstart', onStart, { passive: true });
  panelEl.addEventListener('touchmove', onMove, { passive: false });
  panelEl.addEventListener('touchend', onEnd, { passive: true });
  panelEl.addEventListener('touchcancel', onEnd, { passive: true });
}

export function installFlagshipInteractions() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__ydV21InteractionsInstalled) return;
  window.__ydV21InteractionsInstalled = true;

  // 1. Unlock Web Audio on first user pointer interaction
  window.addEventListener('pointerdown', () => tactileSynth.unlock(), { capture: true, passive: true });
  window.addEventListener('focus', () => tactileSynth.unlock());

  // 2. Native iOS pointer-driven press scale (.is-pressed)
  const pressSelector = '.btn, .mode-card, .mobile-nav button, .yd-hud-chip';
  document.addEventListener('pointerdown', e => {
    const target = e.target?.closest?.(pressSelector);
    if (target && !target.disabled) target.classList.add('is-pressed');
  }, { passive: true });
  const clearPress = () => {
    document.querySelectorAll('.is-pressed').forEach(el => el.classList.remove('is-pressed'));
  };
  document.addEventListener('pointerup', clearPress, { passive: true });
  document.addEventListener('pointercancel', clearPress, { passive: true });

  // 3. Sticky frosted header scroll class
  const onScroll = () => {
    const header = document.querySelector('.site-header');
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ---------------------------------------------------------------------------
// 10. Echo-Shadowing & Listen-First Blur Strip (Speech Chamber / Listening)
// ---------------------------------------------------------------------------
export function createEchoShadowWidget({
  onPlaySentence = null,
  onStopSentence = null,
  onNextSentence = null,
  onToggleBlur = null,
  isBlurred = false
} = {}) {
  if (typeof document === 'undefined') return null;
  const bar = document.createElement('div');
  bar.className = 'yd-echo-strip';

  let echoTimer = null;
  let echoActive = false;
  let runSeq = 0;
  let currentBlurred = Boolean(isBlurred);

  const statusPill = document.createElement('span');
  statusPill.className = 'yd-echo-status tiny';
  statusPill.textContent = 'Echo Shadowing: listen to full sentence → 2.5s mental echo → speak aloud';

  const echoBtn = document.createElement('button');
  echoBtn.type = 'button';
  echoBtn.className = 'btn secondary small-btn';
  echoBtn.textContent = '🔁 Start Echo Shadowing';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'btn ghost small-btn';
  nextBtn.textContent = '⏭ Next Sentence';
  nextBtn.hidden = typeof onNextSentence !== 'function';

  const blurBtn = document.createElement('button');
  blurBtn.type = 'button';
  const applyBlurUi = (flag) => {
    currentBlurred = Boolean(flag);
    blurBtn.className = currentBlurred ? 'btn primary small-btn' : 'btn ghost small-btn';
    blurBtn.textContent = currentBlurred ? '👁️ Transcript blurred (tap to show)' : '🙈 Blur transcript (blind listen)';
  };
  applyBlurUi(currentBlurred);

  const stopEcho = ({ silentStop = false } = {}) => {
    runSeq += 1;
    echoActive = false;
    if (echoTimer) { clearTimeout(echoTimer); echoTimer = null; }
    if (!silentStop) {
      try { onStopSentence?.(); } catch {}
    }
    echoBtn.textContent = '🔁 Start Echo Shadowing';
    echoBtn.className = 'btn secondary small-btn';
    statusPill.textContent = 'Echo Shadowing: listen to full sentence → 2.5s mental echo → speak aloud';
  };

  const runEchoCycle = async ({ advance = false } = {}) => {
    const mySeq = ++runSeq;
    if (echoTimer) { clearTimeout(echoTimer); echoTimer = null; }
    echoActive = true;
    echoBtn.textContent = '⏹ Stop Echo';
    echoBtn.className = 'btn primary small-btn';
    statusPill.textContent = '🔊 1/3 Playing full model sentence…';

    let playMeta = null;
    try {
      const fn = advance && typeof onNextSentence === 'function' ? onNextSentence : onPlaySentence;
      const res = fn?.();
      playMeta = res && typeof res.then === 'function' ? await res : res;
    } catch {
      playMeta = { ok: false };
    }

    if (!echoActive || mySeq !== runSeq) return;
    if (playMeta && playMeta.ok === false) {
      stopEcho({ silentStop: true });
      if (playMeta.reason) statusPill.textContent = playMeta.reason;
      return;
    }

    const sentTag = playMeta?.sentenceIndex != null
      ? `Sentence ${playMeta.sentenceIndex + 1}${playMeta.totalSentences ? '/' + playMeta.totalSentences : ''}`
      : 'this sentence';
    const speakWindowMs = Math.max(4000, Math.min(9000, Math.round((Number(playMeta?.durationMs) || 3500) * 1.15)));

    statusPill.textContent = `🧠 2/3 ${sentTag} finished—2.5s silence: replay the rhythm in your mind…`;
    echoTimer = setTimeout(() => {
      if (!echoActive || mySeq !== runSeq) return;
      statusPill.textContent = `🗣️ 3/3 Speak ${sentTag} aloud now! (ready in ${(speakWindowMs / 1000).toFixed(1)}s)`;
      tactileSynth.tick(true);
      echoTimer = setTimeout(() => {
        if (!echoActive || mySeq !== runSeq) return;
        echoActive = false;
        echoTimer = null;
        echoBtn.textContent = '🔁 Replay Echo';
        echoBtn.className = 'btn secondary small-btn';
        statusPill.textContent = `✅ ${sentTag} done! Tap "Replay Echo" or "Next Sentence".`;
      }, speakWindowMs);
    }, 2500);
  };

  echoBtn.addEventListener('click', () => {
    if (echoActive) {
      stopEcho();
      return;
    }
    void runEchoCycle({ advance: false });
  });

  nextBtn.addEventListener('click', () => {
    void runEchoCycle({ advance: true });
  });

  blurBtn.addEventListener('click', () => {
    if (typeof onToggleBlur === 'function') {
      const nextVal = onToggleBlur(!currentBlurred);
      if (typeof nextVal === 'boolean') applyBlurUi(nextVal);
      else applyBlurUi(!currentBlurred);
    }
  });

  bar._syncBlur = applyBlurUi;
  bar._stopEcho = stopEcho;

  const row = document.createElement('div');
  row.className = 'yd-echo-actions';
  row.append(echoBtn, nextBtn, blurBtn);
  bar.append(row, statusPill);
  return bar;
}
