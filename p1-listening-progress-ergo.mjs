/**
 * YanDao v20.8.23 — P1 Batch 4 Pure-Additive Root ES Module
 * Covers:
 *   #018 Stream A Queue Inspect & Manage Card (view/remove/copy queued items)
 *   #052 Pocket Radio 6-Minute Post-Encoding Quiet Consolidation Banner (Martini 2022)
 *   #074 Progress Page 7-Day Real Health KPI Card (R16.1 zero-hallucination metrics)
 *   #075 Busy-Day MVD (Minimum Viable Day) 5-Word Streak-Protection Helper
 */

export const QUIET_CONSOLIDATION_WINDOW_MS = 6 * 60 * 1000;

export function getQuietConsolidationRemainingMs(lastActivityMs = 0, nowMs = Date.now()) {
  const last = Number(lastActivityMs) || 0;
  const now = Number(nowMs) || Date.now();
  if (!last || now < last) return 0;
  const elapsed = now - last;
  if (elapsed >= QUIET_CONSOLIDATION_WINDOW_MS) return 0;
  return QUIET_CONSOLIDATION_WINDOW_MS - elapsed;
}

export function createQuietConsolidationBanner(lastActivityMs, { nowMs = Date.now(), dismissed = false, onDismiss } = {}) {
  if (typeof document === 'undefined' || dismissed) return null;
  const remainMs = getQuietConsolidationRemainingMs(lastActivityMs, nowMs);
  if (remainMs <= 0) return null;
  const mins = Math.floor(remainMs / 60000);
  const secs = Math.ceil((remainMs % 60000) / 1000);
  const box = document.createElement('div');
  box.className = 'yd-quiet-consolidation-banner';
  const text = document.createElement('span');
  text.className = 'tiny';
  text.textContent = `🧠 Fresh encoding complete — quiet consolidation recommended for ${mins > 0 ? `${mins}m ` : ''}${secs}s before listening (reduces interference)`;
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'btn ghost small-btn';
  skip.textContent = 'Listen Now';
  skip.addEventListener('click', () => {
    box.remove();
    if (typeof onDismiss === 'function') onDismiss();
  });
  box.append(text, skip);
  return box;
}

export function createStreamAQueueDrawerCard(state, { onRemove, onCopy, onExport, onClear } = {}) {
  if (typeof document === 'undefined') return null;
  const queue = Array.isArray(state?.streamAQueue) ? state.streamAQueue.filter(Boolean) : [];
  if (!queue.length) return null;
  const details = document.createElement('details');
  details.className = 'panel soft yd-streama-drawer';
  const summary = document.createElement('summary');
  summary.className = 'yd-streama-summary';
  summary.textContent = `📋 Tonight's Stream A Paper Repair Queue (${queue.length} items · locked in handover)`;
  details.append(summary);

  const list = document.createElement('div');
  list.className = 'yd-streama-list';
  queue.slice(0, 30).forEach(item => {
    const row = document.createElement('div');
    row.className = 'yd-streama-row';
    const info = document.createElement('span');
    info.className = 'yd-streama-term';
    const term = String(item.term || item.word || item.id || '').trim();
    const note = String(item.note || '').trim();
    info.textContent = note ? `${term} · ${note.slice(0, 28)}` : term;
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn ghost small-btn yd-streama-del';
    del.textContent = 'Remove';
    del.addEventListener('click', () => {
      if (typeof onRemove === 'function') onRemove(item.id);
    });
    row.append(info, del);
    list.append(row);
  });
  details.append(list);

  const actions = document.createElement('div');
  actions.className = 'inline-actions yd-streama-actions';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn secondary small-btn';
  copyBtn.textContent = 'Copy List';
  copyBtn.addEventListener('click', () => { if (typeof onCopy === 'function') onCopy(); });
  const expBtn = document.createElement('button');
  expBtn.type = 'button';
  expBtn.className = 'btn ghost small-btn';
  expBtn.textContent = 'Export JSON';
  expBtn.addEventListener('click', () => { if (typeof onExport === 'function') onExport(); });
  actions.append(copyBtn, expBtn);
  if (typeof onClear === 'function') {
    const clrBtn = document.createElement('button');
    clrBtn.type = 'button';
    clrBtn.className = 'btn ghost small-btn yd-streama-clear';
    clrBtn.textContent = '🧹 Clear All';
    clrBtn.addEventListener('click', () => onClear());
    actions.append(clrBtn);
  }
  details.append(actions);
  return details;
}

export function computeWeeklyHealthKpis(state = {}, now = new Date()) {
  const cutoff = (now instanceof Date ? now.getTime() : Date.now()) - 7 * 24 * 60 * 60 * 1000;
  const inWindow = ts => {
    const t = Date.parse(ts || '');
    return Number.isFinite(t) && t >= cutoff;
  };
  const sessions = (Array.isArray(state.sessions) ? state.sessions : []).filter(s => inWindow(s?.endedAt || s?.startedAt));
  const activeMinutes7d = Math.round(sessions.reduce((acc, s) => acc + Math.max(0, Number(s?.activeMs) || 0), 0) / 60000);

  const vocabAll = [
    ...(Array.isArray(state.vocabularyAttempts) ? state.vocabularyAttempts : []),
    ...(Array.isArray(state.dailyJourney?.vocabularyAttempts) ? state.dailyJourney.vocabularyAttempts : [])
  ].filter(a => a && !a.rehearsal && inWindow(a.at));
  const vocabSeen = new Set();
  const vocabDedup = vocabAll.filter(a => {
    const key = a.id || `${a.taskId}|${a.at}`;
    if (vocabSeen.has(key)) return false;
    vocabSeen.add(key);
    return true;
  });
  const vocabFirstAccPct = vocabDedup.length
    ? Math.round((vocabDedup.filter(a => a.correct === true).length / vocabDedup.length) * 100)
    : null;

  const transfer7d = (Array.isArray(state.transferAttempts) ? state.transferAttempts : []).filter(a => a && !a.skipped && inWindow(a.at || a.firstSubmittedAt)).length;
  const retell7d = (Array.isArray(state.readingRetellingAttempts) ? state.readingRetellingAttempts : []).filter(a => a && inWindow(a.at)).length;
  const speech7d = (Array.isArray(state.speechAttempts) ? state.speechAttempts : []).filter(a => a && inWindow(a.at)).length;
  const complex7d = (Array.isArray(state.complexLabProgress?.entries) ? state.complexLabProgress.entries : []).filter(e => e && inWindow(e.at)).length;
  const sentenceListening7d = (Array.isArray(state.attempts) ? state.attempts : []).filter(a => {
    if (!a || a.skipped || !inWindow(a.at)) return false;
    const kind = String(a.kind || '').toLowerCase();
    const mod = String(a.module || a.mode || a.promptType || '').toLowerCase();
    return kind === 'sentence' || kind === 'sentences' || kind === 'listening' || mod === 'sentences' || mod === 'listening';
  }).length;
  const comicAll = [
    ...(Array.isArray(state.comicTheaterAttempts) ? state.comicTheaterAttempts : []),
    ...(Array.isArray(state.dailyJourney?.comicTheaterAttempts) ? state.dailyJourney.comicTheaterAttempts : [])
  ].filter(a => a && !a.skipped && inWindow(a.at || a.submittedAt || a.submitted_at || a.completedAt));
  const comicSeen = new Set();
  const comic7d = comicAll.filter(a => {
    const key = a.id || `${a.promptId || a.prompt_id || ''}|${a.at || a.submittedAt || a.submitted_at || ''}`;
    if (comicSeen.has(key)) return false;
    comicSeen.add(key);
    return true;
  }).length;
  const outputCount7d = transfer7d + retell7d + speech7d + complex7d + sentenceListening7d + comic7d;

  const streamACount = Array.isArray(state.streamAQueue) ? state.streamAQueue.length : 0;
  const nowIso = (now instanceof Date ? now : new Date()).toISOString();
  const dueCount = (Array.isArray(state.items) ? state.items : []).filter(i => i && !i.archived && !i.paused && i.dueAt && String(i.dueAt) <= nowIso).length;

  return {
    activeMinutes7d,
    vocabFirstAccPct,
    vocabSampleCount7d: vocabDedup.length,
    outputCount7d,
    streamACount,
    dueCount
  };
}

export function createWeeklyHealthKpiCard(state = {}, now = new Date()) {
  if (typeof document === 'undefined') return null;
  const k = computeWeeklyHealthKpis(state, now);
  const card = document.createElement('section');
  card.className = 'panel soft yd-weekly-kpi-card';
  const eyebrow = document.createElement('div');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = '7-DAY HEALTH METRICS · WEEKLY HEALTH KPI';
  const grid = document.createElement('div');
  grid.className = 'yd-kpi-grid';
  const tiles = [
    { label: 'Active Time', value: `${k.activeMinutes7d} min` },
    { label: '1st-Try Vocab Acc', value: k.vocabFirstAccPct === null ? '—' : `${k.vocabFirstAccPct}%` },
    { label: 'Active Output', value: `${k.outputCount7d}` },
    { label: 'Stream A / Due', value: `${k.streamACount} / ${k.dueCount}` }
  ];
  for (const t of tiles) {
    const cell = document.createElement('div');
    cell.className = 'yd-kpi-tile';
    const v = document.createElement('strong');
    v.textContent = t.value;
    const l = document.createElement('span');
    l.className = 'tiny';
    l.textContent = t.label;
    cell.append(v, l);
    grid.append(cell);
  }
  card.append(eyebrow, grid);
  return card;
}

export function pickBusyDayMvdQueue(items = [], limit = 5, now = new Date()) {
  const nowIso = (now instanceof Date ? now : new Date()).toISOString();
  const active = (Array.isArray(items) ? items : []).filter(i => i && !i.archived && !i.paused);
  const due = active.filter(i => i.dueAt && String(i.dueAt) <= nowIso);
  const pool = due.length ? due : active;
  return pool
    .slice()
    .sort((a, b) => {
      const sa = a.status === 'N' ? 0 : a.status === 'V' ? 1 : 2;
      const sb = b.status === 'N' ? 0 : b.status === 'V' ? 1 : 2;
      if (sa !== sb) return sa - sb;
      return String(a.dueAt || '').localeCompare(String(b.dueAt || ''));
    })
    .slice(0, Math.max(1, Number(limit) || 5));
}
