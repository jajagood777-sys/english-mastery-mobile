/**
 * YanDao v20.8.23 — P1 Batch 6 Pure-Additive Root ES Module
 * Covers:
 *   #034 Reading Time Estimate Badge (word count & estimated minutes at 180 WPM)
 *   #049 Spelling Forge First-Try Misses Pill (highlights words needing handwriting review)
 *   #082 Handover ZIP Contents Preview Strip (shows exact files + Stream A + recordings count before export)
 */

export function estimateReadingStats(text = '', wpm = 180) {
  const words = (String(text || '').match(/[A-Za-z][A-Za-z'-]*/g) || []).length;
  const minutes = words ? Math.max(1, Math.round(words / Math.max(80, Number(wpm) || 180))) : 0;
  return { words, minutes };
}

export function createReadingEstimateBadge(text = '') {
  if (typeof document === 'undefined') return null;
  const { words, minutes } = estimateReadingStats(text);
  if (!words) return null;
  const badge = document.createElement('div');
  badge.className = 'tiny yd-reading-estimate-badge';
  badge.textContent = `⏱ ~${minutes} min · ${words} words (read for flow first; double-tap unfamiliar words)`;
  return badge;
}

export function countSpellingFirstTryMisses(attempts = []) {
  return (Array.isArray(attempts) ? attempts : []).filter(a => a && !a.skipped && a.firstCorrect === false).length;
}

export function createSpellingMissesPill(attempts = []) {
  if (typeof document === 'undefined') return null;
  const misses = countSpellingFirstTryMisses(attempts);
  if (misses <= 0) return null;
  const pill = document.createElement('div');
  pill.className = 'chip tiny yd-spelling-misses-pill';
  pill.textContent = `🔁 ${misses} first-try miss${misses === 1 ? '' : 'es'} (auto-logged to Battle Report & Stream A)`;
  return pill;
}

export function buildHandoverContentsSummary({ report = null, streamACount = 0, recordingCount = 0, hasPack = false } = {}) {
  const parts = ['Battle Report JSON', 'Structured Feedback JSON'];
  if (hasPack) parts.push('Source Pack');
  if (Number(streamACount) > 0) parts.push(`Stream A (${Number(streamACount)})`);
  if (Number(recordingCount) > 0) parts.push(`${Number(recordingCount)} local recording(s)`);
  return {
    parts,
    text: `📦 Handoff ZIP includes: ${parts.join(' · ')}`
  };
}

export function createHandoverContentsPreview({ report = null, streamACount = 0, recordingCount = 0, hasPack = false } = {}) {
  if (typeof document === 'undefined') return null;
  const summary = buildHandoverContentsSummary({ report, streamACount, recordingCount, hasPack });
  const bar = document.createElement('div');
  bar.className = 'tiny yd-handover-preview-bar';
  bar.textContent = summary.text;
  return bar;
}
