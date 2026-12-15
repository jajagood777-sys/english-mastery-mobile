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
  meta.textContent = `${cleanTarget.length} letters · ${sylParts.filter(s => s.trim()).length} syllable chunk(s)`;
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
export function computeFsrsRetrievability(elapsedDays = 0, stabilityDays = 1, decay = -0.5) {
  const s = Math.max(0.1, Number(stabilityDays) || 1);
  const t = Math.max(0, Number(elapsedDays) || 0);
  const factor = Math.pow(0.9, 1 / decay) - 1;
  const r = Math.pow(1 + (factor * t) / s, decay);
  return Math.max(0, Math.min(1, r));
}

export function createFsrsRetrievabilityBar(item = {}, fsrsCard = null) {
  if (typeof document === 'undefined') return null;
  const stability = Number(fsrsCard?.stability || item?.stability || (item?.status === 'K' ? 14 : item?.status === 'V' ? 3 : 1));
  const lastAt = fsrsCard?.lastReview || item?.lastReviewedAt || item?.updatedAt || null;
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

// Real-time daily study check-in aggregator (counts ANY real study activity, NOT gated on exporting battle reports)
export function collectDailyStudyActivityMap(data = {}, dateKeyFn = null) {
  const keyOf = d => {
    const dt = d instanceof Date ? d : new Date(d);
    if (Number.isNaN(dt.getTime())) return '';
    return dateKeyFn ? dateKeyFn(dt) : dt.toISOString().slice(0, 10);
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
  const todayKey = dateKeyFn ? dateKeyFn(new Date()) : new Date().toISOString().slice(0, 10);
  const keyOf = ts => {
    if (!ts) return '';
    const dt = new Date(ts);
    return Number.isNaN(dt.getTime()) ? '' : (dateKeyFn ? dateKeyFn(dt) : dt.toISOString().slice(0, 10));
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

export function createHomeRingsWidget(metrics = {}, weekDays = [], { streak = 0, totalDays = 0 } = {}) {
  if (typeof document === 'undefined') return null;
  const wrap = document.createElement('div');
  wrap.className = 'yd-rings-card';

  const rev = Math.max(4, Math.min(100, Number(metrics.reviewPct || 0)));
  const inp = Math.max(4, Math.min(100, Number(metrics.inputPct || 0)));
  const out = Math.max(4, Math.min(100, Number(metrics.outputPct || 0)));
  const overall = Math.max(0, Math.min(100, Number(metrics.overallPct || 0)));

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 120 120');
  svg.setAttribute('class', 'yd-activity-rings');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Today's 3-ring progress ${overall}%`);

  const defs = document.createElementNS(svgNS, 'defs');
  const grads = [
    ['yd-g-rev', '#ff375f', '#ff7a90'],
    ['yd-g-in', '#30d158', '#7ef29d'],
    ['yd-g-out', '#0a84ff', '#64d2ff']
  ];
  for (const [id, c1, c2] of grads) {
    const lg = document.createElementNS(svgNS, 'linearGradient');
    lg.setAttribute('id', id);
    lg.setAttribute('x1', '0%'); lg.setAttribute('y1', '0%');
    lg.setAttribute('x2', '100%'); lg.setAttribute('y2', '100%');
    const s1 = document.createElementNS(svgNS, 'stop'); s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', c1);
    const s2 = document.createElementNS(svgNS, 'stop'); s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', c2);
    lg.append(s1, s2);
    defs.append(lg);
  }
  svg.append(defs);

  const g = document.createElementNS(svgNS, 'g');
  g.setAttribute('transform', 'rotate(-90 60 60)');
  g.setAttribute('fill', 'none');
  g.setAttribute('stroke-width', '8.5');
  g.setAttribute('stroke-linecap', 'round');

  const rings = [
    { r: 50, track: '#ff375f', url: 'url(#yd-g-rev)', p: rev },
    { r: 38.5, track: '#30d158', url: 'url(#yd-g-in)', p: inp },
    { r: 27, track: '#0a84ff', url: 'url(#yd-g-out)', p: out }
  ];
  for (const ring of rings) {
    const tr = document.createElementNS(svgNS, 'circle');
    tr.setAttribute('class', 'yd-ring-track');
    tr.setAttribute('cx', '60'); tr.setAttribute('cy', '60'); tr.setAttribute('r', String(ring.r));
    tr.setAttribute('stroke', ring.track);

    const arc = document.createElementNS(svgNS, 'circle');
    arc.setAttribute('class', 'yd-ring-arc');
    arc.setAttribute('cx', '60'); arc.setAttribute('cy', '60'); arc.setAttribute('r', String(ring.r));
    arc.setAttribute('stroke', ring.url);
    arc.setAttribute('pathLength', '100');
    arc.style.setProperty('--p', String(ring.p));
    g.append(tr, arc);
  }
  svg.append(g);

  const txt = document.createElementNS(svgNS, 'text');
  txt.setAttribute('x', '60'); txt.setAttribute('y', '64');
  txt.setAttribute('text-anchor', 'middle');
  txt.setAttribute('class', 'yd-ring-center-text');
  txt.textContent = `${overall}%`;
  svg.append(txt);

  const right = document.createElement('div');
  right.className = 'yd-rings-meta';

  const legend = document.createElement('div');
  legend.className = 'yd-rings-legend';
  const items = [
    ['is-rev', 'Review', `${metrics.reviewPct || 0}%`],
    ['is-in', 'Input', `${metrics.inputPct || 0}%`],
    ['is-out', 'Output', `${metrics.outputPct || 0}%`]
  ];
  for (const [cls, label, val] of items) {
    const pill = document.createElement('span');
    pill.className = `yd-ring-pill ${cls}`;
    pill.textContent = `${label} ${val}`;
    legend.append(pill);
  }

  const active7 = weekDays.filter(d => d.mins > 0).length;
  const pct7 = Math.round((active7 / Math.max(1, weekDays.length || 7)) * 100);
  const head = document.createElement('div');
  head.className = 'yd-momentum-head';
  const st = document.createElement('strong');
  st.textContent = `${streak}-day streak · ${totalDays} total days`;
  const cp = document.createElement('span');
  cp.className = 'yd-consistency-pill';
  cp.textContent = `7d: ${active7}/7 (${pct7}%)`;
  head.append(st, cp);

  const row = document.createElement('div');
  row.className = 'yd-week-micro-row';
  for (const d of weekDays) {
    const cell = document.createElement('div');
    cell.className = 'yd-micro-day';
    if (d.today) cell.dataset.today = '1';
    const ringDot = document.createElement('div');
    ringDot.className = 'yd-micro-ring';
    const pct = d.mins > 0 ? Math.min(100, Math.max(25, Math.round((d.mins / 20) * 100))) : 0;
    ringDot.style.setProperty('--p', String(pct));
    ringDot.title = `${d.dateKey}: ${d.mins} min`;
    const lb = document.createElement('span');
    lb.className = 'yd-micro-label';
    lb.textContent = d.label;
    cell.append(ringDot, lb);
    row.append(cell);
  }

  right.append(head, legend, row);
  wrap.append(svg, right);
  return wrap;
}

// ---------------------------------------------------------------------------
// 5. Progress Page: Past-to-Future Split Heatmap + FSRS Stability Curve
// ---------------------------------------------------------------------------
export function buildPastFutureHeatmapCells(data = {}, dateKeyFn = null, { pastDays = 63, futureDays = 14 } = {}) {
  const today = new Date();
  const keyOf = d => (dateKeyFn ? dateKeyFn(d) : d.toISOString().slice(0, 10));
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
    const dueStr = it?.nextReview || it?.dueAt || it?.due;
    if (!dueStr) continue;
    const dt = new Date(dueStr);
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
    const s = Number(card?.stability || 0);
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
