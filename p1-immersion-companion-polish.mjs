/**
 * YanDao v20.8.23 — P1 Batch 8 Pure-Additive Root ES Module
 * Covers:
 *   #058 Pocket Radio 1-Tap 0.85x Slow Drill Toggle Pill
 *   #068 Adaptive Companion Lab Module Completion Progress Bar
 *   #090 Library Currently-Loaded Pack Status Summary Card
 */

export function toggleSlowDrillRate(currentRate = 1.0) {
  const cur = Number(currentRate) || 1.0;
  return Math.abs(cur - 0.85) < 0.03 ? 1.0 : 0.85;
}

export function createRadioSlowDrillToggle(currentRate = 1.0, { onToggle } = {}) {
  if (typeof document === 'undefined') return null;
  const isSlow = Math.abs((Number(currentRate) || 1.0) - 0.85) < 0.03;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = isSlow ? 'btn primary small-btn yd-slow-drill-btn' : 'btn ghost small-btn yd-slow-drill-btn';
  b.textContent = isSlow ? '🐢 0.85x Slow Active (tap for 1.0x)' : '🐢 0.85x Slow Listen';
  b.addEventListener('click', () => {
    const next = toggleSlowDrillRate(currentRate);
    if (typeof onToggle === 'function') onToggle(next);
  });
  return b;
}

export function computeCompanionCompletion(doneIds = [], totalBlocks = 0) {
  const total = Math.max(0, Number(totalBlocks) || 0);
  const done = Math.min(total, Array.isArray(doneIds) ? new Set(doneIds).size : 0);
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { done, total, pct };
}

export function createCompanionProgressBar(doneIds = [], totalBlocks = 0) {
  if (typeof document === 'undefined') return null;
  const { done, total, pct } = computeCompanionCompletion(doneIds, totalBlocks);
  if (!total) return null;
  const wrap = document.createElement('div');
  wrap.className = 'yd-companion-prog-wrap';
  const label = document.createElement('div');
  label.className = 'tiny';
  label.textContent = `Companion Progress: ${done} / ${total} (${pct}%)`;
  const track = document.createElement('div');
  track.className = 'yd-writing-goal-track';
  const fill = document.createElement('div');
  fill.className = 'yd-writing-goal-fill' + (pct >= 100 ? ' is-target' : '');
  fill.style.width = `${pct}%`;
  track.append(fill);
  wrap.append(label, track);
  return wrap;
}

export function summarizeLoadedPackForLibrary(data = {}) {
  const pack = data?.dailyPack;
  if (!pack || typeof pack !== 'object') return null;
  const vocabCount = Array.isArray(pack.vocabularyPractice) ? pack.vocabularyPractice.length : 0;
  const readingCount = Array.isArray(pack.readingIds) ? pack.readingIds.length : 0;
  const speechCount = Array.isArray(pack.speechIds) ? pack.speechIds.length : 0;
  const historyCount = Array.isArray(data.packHistory) ? data.packHistory.length : 0;
  return {
    title: String(pack.title || pack.packId || 'Active Study Pack'),
    vocabCount,
    readingCount,
    speechCount,
    historyCount,
    summaryText: `${vocabCount} vocab · ${readingCount} reading · ${speechCount} speech · ${historyCount} pack(s) imported`
  };
}

export function createLibraryPackStatusCard(data = {}) {
  if (typeof document === 'undefined') return null;
  const info = summarizeLoadedPackForLibrary(data);
  if (!info) return null;
  const card = document.createElement('section');
  card.className = 'panel soft yd-library-pack-status';
  const eb = document.createElement('div');
  eb.className = 'eyebrow';
  eb.textContent = 'ACTIVE STUDY PACK';
  const h3 = document.createElement('strong');
  h3.textContent = info.title;
  const sub = document.createElement('p');
  sub.className = 'tiny subtle';
  sub.textContent = info.summaryText;
  card.append(eb, h3, sub);
  return card;
}
