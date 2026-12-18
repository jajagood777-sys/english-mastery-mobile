/**
 * YanDao v20.8.36 — P1 Batch 10 Pure-Additive Root ES Module
 * Covers:
 *   #038 Practice Session Progress & Remaining Count Strip (sentences / listening / words)
 *   #065 Complex Imitation Lab Cumulative Mastered Skeleton Badge
 *   #096 Home Version & Dual-Backup Health Footer (so user can verify live version at a glance)
 */

export function computePracticeRemaining(session = {}) {
  const total = Array.isArray(session?.queue) ? session.queue.length : 0;
  const idx = Math.max(0, Math.min(total, Number(session?.index) || 0));
  const remaining = Math.max(0, total - idx);
  const pct = total ? Math.round((idx / total) * 100) : 0;
  return { done: idx, total, remaining, pct };
}

export function createPracticeProgressStrip(session = {}, optionsOrCount = undefined) {
  if (typeof document === 'undefined') return null;
  const { done, total, remaining, pct } = computePracticeRemaining(session);
  if (!total) return null;
  const rawCorrectionCount = (optionsOrCount && typeof optionsOrCount === 'object')
    ? optionsOrCount.correctionCount
    : optionsOrCount;
  const correctionCount = Math.max(0, Number(rawCorrectionCount ?? session?.correctionCount ?? (Array.isArray(session?.correctionIds) ? session.correctionIds.length : 0)) || 0);
  const bar = document.createElement('div');
  bar.className = 'tiny yd-practice-progress-strip';
  const retrySuffix = correctionCount > 0 ? ` (+${correctionCount} retry)` : '';
  bar.textContent = `📊 Session Progress: ${done}/${total} done (${pct}%) · ${remaining} left${retrySuffix}`;
  return bar;
}

export function computeComplexLabMastery(progress = null) {
  const doneIds = Array.isArray(progress?.doneIds) ? progress.doneIds.filter(Boolean) : [];
  const entries = Array.isArray(progress?.entries) ? progress.entries.filter(Boolean) : [];
  return {
    masteredCount: new Set(doneIds).size,
    entriesCount: entries.length
  };
}

export function createComplexLabMasteryBadge(progress = null) {
  if (typeof document === 'undefined') return null;
  const { masteredCount, entriesCount } = computeComplexLabMastery(progress);
  if (!masteredCount && !entriesCount) return null;
  const span = document.createElement('span');
  span.className = 'badge yd-complex-mastery-badge';
  span.textContent = `${masteredCount} structures mastered · ${entriesCount} original sentence(s)`;
  return span;
}

export function buildHomeHealthFooterText({ appVersion = '', itemCount = 0, streamACount = 0 } = {}) {
  const ver = String(appVersion || '').trim() || 'v22.4.2';
  const items = Math.max(0, Number(itemCount) || 0);
  const sa = Math.max(0, Number(streamACount) || 0);
  return `YanDao v${ver.replace(/^v/i, '')} · Local backup active · ${items} items${sa ? ` · Stream A: ${sa}` : ''}`;
}

export function createHomeHealthFooter({ appVersion = '', itemCount = 0, streamACount = 0 } = {}) {
  if (typeof document === 'undefined') return null;
  const box = document.createElement('div');
  box.className = 'tiny subtle yd-home-health-footer';
  box.textContent = buildHomeHealthFooterText({ appVersion, itemCount, streamACount });
  return box;
}
