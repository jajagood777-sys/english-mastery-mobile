/**
 * YanDao v20.8.23 — P1 Batch 7 Pure-Additive Root ES Module
 * Covers:
 *   #028 Vocabulary Remaining & ETA Pill (remaining tasks + ~12s/item estimate)
 *   #046 Speech Chamber Word Count & Band-7 Pace Target Badge (~145 WPM)
 *   #086 Battle Report Factual Session Highlight Strip (real minutes, attempts, Stream A count)
 */

export function computeVocabEta(currentIndex = 0, totalTasks = 0, secPerItem = 12) {
  const total = Math.max(0, Number(totalTasks) || 0);
  const idx = Math.max(0, Math.min(total, Number(currentIndex) || 0));
  const remaining = Math.max(0, total - idx);
  const estMinutes = remaining ? Math.max(1, Math.ceil((remaining * Math.max(5, Number(secPerItem) || 12)) / 60)) : 0;
  return { remaining, estMinutes };
}

export function createVocabEtaPill(currentIndex = 0, totalTasks = 0) {
  if (typeof document === 'undefined') return null;
  const { remaining, estMinutes } = computeVocabEta(currentIndex, totalTasks);
  if (remaining <= 0) return null;
  const pill = document.createElement('span');
  pill.className = 'chip tiny yd-vocab-eta-pill';
  pill.textContent = `⏳ ${remaining} left · ~${estMinutes} min`;
  return pill;
}

export function computeSpeechPaceTarget(scriptEn = '', targetWpm = 145) {
  const words = (String(scriptEn || '').match(/[A-Za-z][A-Za-z'-]*/g) || []).length;
  const targetSec = words ? Math.max(8, Math.round((words / Math.max(90, Number(targetWpm) || 145)) * 60)) : 0;
  return { words, targetSec };
}

export function createSpeechPaceBadge(scriptEn = '') {
  if (typeof document === 'undefined') return null;
  const { words, targetSec } = computeSpeechPaceTarget(scriptEn);
  if (!words) return null;
  const badge = document.createElement('div');
  badge.className = 'tiny yd-speech-pace-badge';
  badge.textContent = `🎙 ${words} words · Natural pace target ~${targetSec}s (145 WPM)`;
  return badge;
}

export function buildSessionHighlightLine(report = {}, streamACount = 0) {
  const mins = Math.max(0, Math.round((Number(report?.active_seconds) || 0) / 60));
  const rated = Number(report?.total_rated_attempts) || 0;
  const vocabDone = Number(report?.vocabulary_practice_evidence?.summary?.total) || 0;
  const totalTouch = rated + vocabDone;
  const sa = Math.max(0, Number(streamACount) || 0);
  const parts = [`${mins} min active study`];
  if (totalTouch > 0) parts.push(`${totalTouch} responses`);
  if (sa > 0) parts.push(`${sa} queued for tonight's Stream A`);
  return parts.join(' · ');
}

export function createSessionHighlightStrip(report = {}, streamACount = 0) {
  if (typeof document === 'undefined') return null;
  const line = buildSessionHighlightLine(report, streamACount);
  if (!line) return null;
  const bar = document.createElement('div');
  bar.className = 'tiny yd-session-highlight-strip';
  bar.textContent = `📌 ${line}`;
  return bar;
}
