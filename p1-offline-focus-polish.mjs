/**
 * YanDao v20.8.23 — P1 Batch 9 Pure-Additive Root ES Module
 * Covers:
 *   #094 Offline Continuity Status Strip (calm offline badge when navigator.onLine === false)
 *   #043 Reading Vocabulary Quick-Stats + 1-Tap Promote N/Untested to Stream A
 *   #088 Reports Archive Lifetime Milestone Strip (real totals from local reports)
 */

export function createOfflineStatusStrip(isOnline = (typeof navigator === 'undefined' ? true : navigator.onLine !== false)) {
  if (typeof document === 'undefined' || isOnline) return null;
  const bar = document.createElement('div');
  bar.className = 'tiny yd-offline-strip';
  bar.textContent = '📴 Offline Mode · Local progress, offline audio, and handoff export continue working normally.';
  return bar;
}

export function summarizeReadingVocabByStatus(words = []) {
  const list = Array.isArray(words) ? words.filter(Boolean) : [];
  let nCount = 0;
  let vCount = 0;
  let untestedCount = 0;
  for (const w of list) {
    const st = String(w.status || 'UNTESTED').toUpperCase();
    if (st === 'N') nCount++;
    else if (st === 'V') vCount++;
    else if (st === 'UNTESTED') untestedCount++;
  }
  return { total: list.length, nCount, vCount, untestedCount };
}

export function createReadingVocabQuickBar(words = [], { onSendToStreamA, queuedTerms = null, queuedSet = null } = {}) {
  if (typeof document === 'undefined') return null;
  const s = summarizeReadingVocabByStatus(words);
  if (!s.total) return null;
  const bar = document.createElement('div');
  bar.className = 'yd-reading-vocab-quickbar';
  const info = document.createElement('span');
  info.className = 'tiny';
  info.textContent = `Vocab Stats: ${s.total} total · Miss (N) ${s.nCount} · Vague (V) ${s.vCount} · Untested ${s.untestedCount}`;
  bar.append(info);
  const queued = new Set();
  const addQueued = (src) => {
    if (!src) return;
    if (src instanceof Set || Array.isArray(src)) {
      for (const item of src) {
        const key = String(item || '').trim().toLowerCase();
        if (key) queued.add(key);
      }
    }
  };
  addQueued(queuedSet);
  addQueued(queuedTerms);
  const candidates = (Array.isArray(words) ? words : []).filter(w => {
    const st = String(w?.status || 'UNTESTED').toUpperCase();
    if (!(st === 'N' || st === 'V' || st === 'UNTESTED')) return false;
    if (queued.size > 0) {
      const term = String(w?.word || w?.target || w?.expression || w?.term || '').trim().toLowerCase();
      if (term && queued.has(term)) return false;
    }
    return true;
  });
  if (candidates.length > 0 && typeof onSendToStreamA === 'function') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn secondary small-btn';
    b.textContent = `📮 Send ${Math.min(12, candidates.length)} Unstable Word(s) to Tonight's Stream A`;
    b.addEventListener('click', () => onSendToStreamA(candidates.slice(0, 12)));
    bar.append(b);
  }
  return bar;
}

export function summarizeReportsArchive(reports = []) {
  const list = Array.isArray(reports) ? reports.filter(Boolean) : [];
  const count = list.length;
  const totalMinutes = Math.round(list.reduce((acc, r) => acc + Math.max(0, Number(r.active_seconds) || 0), 0) / 60);
  const totalRated = list.reduce((acc, r) => acc + Math.max(0, Number(r.total_rated_attempts) || 0), 0);
  return { count, totalMinutes, totalRated };
}

export function createReportsMilestoneStrip(reports = []) {
  if (typeof document === 'undefined') return null;
  const s = summarizeReportsArchive(reports);
  if (!s.count) return null;
  const bar = document.createElement('div');
  bar.className = 'tiny yd-reports-milestone-strip';
  bar.textContent = `📜 ${s.count} archived report(s) · ${s.totalMinutes} active min · ${s.totalRated} rated responses`;
  return bar;
}
