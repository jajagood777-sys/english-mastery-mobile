/**
 * YanDao v20.8.32 — Pure-Additive Root ES Module
 * 1) R18.0 Atomic Code + Independent Per-Item K/V/N Next-Due Preview Badge
 * 2) Persistent Bedtime Sleep Timer Memory for One-Screen Music Player
 */

export const R180_LADDER_DAYS = [1, 3, 7, 14, 30];

/**
 * Computes the next independent review date (BJT YYYY-MM-DD) for a single atomic item.
 */
export function isReceptiveOnlyGrade(grade = '', receptiveOnly = false) {
  if (receptiveOnly) return true;
  const raw = String(grade || '').trim();
  const up = raw.toUpperCase();
  return raw === '✓(0)' || up === 'R' || up === 'RECEPTIVE' || up.includes('RECEPTIVE_OK') || up.includes('PRODUCTIVE_GAP');
}

export function computeAtomicNextDueBjt({ grade = 'K', currentStreak = 0, todayBjt = '', receptiveOnly = false } = {}) {
  const g = String(grade || '').trim().toUpperCase();
  const base = /^\d{4}-\d{2}-\d{2}$/.test(String(todayBjt || ''))
    ? new Date(`${todayBjt}T00:00:00Z`)
    : new Date(Date.now() + 8 * 3600 * 1000);
  const safeStreak = Math.max(0, Number(currentStreak) || 0);
  if (isReceptiveOnlyGrade(grade, receptiveOnly)) {
    const dt = new Date(base.getTime() + 86400000);
    return { grade: '✓(0)', nextStreak: 0, intervalDays: 1, nextDueBjt: dt.toISOString().slice(0, 10), receptiveOnly: true };
  }
  if (g === 'K') {
    const nextStreak = safeStreak + 1;
    const idx = Math.max(0, Math.min(nextStreak, R180_LADDER_DAYS.length - 1));
    const days = R180_LADDER_DAYS[idx];
    const dt = new Date(base.getTime() + days * 86400000);
    return { grade: 'K', nextStreak, intervalDays: days, nextDueBjt: dt.toISOString().slice(0, 10) };
  }
  const dt = new Date(base.getTime() + 86400000);
  return { grade: g === 'V' ? 'V' : 'N', nextStreak: 0, intervalDays: 1, nextDueBjt: dt.toISOString().slice(0, 10) };
}

/**
 * Formats a compact atomic-code pill (e.g. "#V014 · Next +3d") for WebApp/Paper parity.
 */
export function createAtomicCodeBadge({ atomicCode = '', streak = 0, grade = '', receptiveOnly = false } = {}) {
  if (typeof document === 'undefined' || !atomicCode) return null;
  const span = document.createElement('span');
  span.className = 'chip tiny yd-atomic-code-chip';
  const code = String(atomicCode).trim().toUpperCase();
  if (grade || receptiveOnly) {
    const info = computeAtomicNextDueBjt({ grade, currentStreak: streak, receptiveOnly });
    span.textContent = info.receptiveOnly
      ? `#${code} · ✓(0) Receptive Only → +${info.intervalDays}d`
      : `#${code} · ${info.grade} → +${info.intervalDays}d`;
  } else {
    span.textContent = `#${code}`;
  }
  return span;
}

export const SLEEP_PRESET_CYCLE = [0, -1, 15, 30, 45]; // 0 = off, -1 = end of current episode, >0 = minutes

export function nextSleepPresetValue(currentVal = 0) {
  const cur = Number(currentVal) || 0;
  const idx = SLEEP_PRESET_CYCLE.indexOf(cur);
  return SLEEP_PRESET_CYCLE[(idx + 1) % SLEEP_PRESET_CYCLE.length];
}

export function formatSleepPresetLabel(val = 0) {
  const v = Number(val) || 0;
  if (v === -1) return '🌙 End of Ep';
  if (v > 0) return `🌙 ${v}m`;
  return '🌙 Timer';
}
