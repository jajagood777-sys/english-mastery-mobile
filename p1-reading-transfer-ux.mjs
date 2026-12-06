/**
 * YanDao v20.8.19 — P1 Batch 6 Pure-Additive Root ES Module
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
  badge.textContent = `⏱ 约 ${minutes} 分钟 · ${words} 词（建议先畅读抓主线，遇生词双击标词）`;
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
  pill.textContent = `🔁 本轮首错 ${misses} 词（将自动回传战报并升级纸面手写）`;
  return pill;
}

export function buildHandoverContentsSummary({ report = null, streamACount = 0, recordingCount = 0, hasPack = false } = {}) {
  const parts = ['战报 JSON', '结构化反馈 JSON'];
  if (hasPack) parts.push('原始学习包');
  if (Number(streamACount) > 0) parts.push(`Stream A ${Number(streamACount)} 项`);
  if (Number(recordingCount) > 0) parts.push(`本机录音 ${Number(recordingCount)} 段`);
  return {
    parts,
    text: `📦 交接包将包含：${parts.join(' · ')}`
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
