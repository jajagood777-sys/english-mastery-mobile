/**
 * YanDao v20.8.24 — Pure-Additive Root ES Module
 * 1) Auto-computed BJT (Asia/Shanghai) Forgetting-Curve Next Review Schedule (+1d -> +3d -> +7d -> +14d -> +30d)
 * 2) 14-Day Word Mute / Pause state helpers (silences fatigued words like 'enormous' without deleting history)
 */

const LADDER_STEPS = [1, 3, 7, 14, 30];

export function getBjtDateStr(now = new Date()) {
  const dt = now instanceof Date ? now : new Date(now);
  const ms = dt.getTime() + 8 * 3600 * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

function addDaysYmd(ymd, days) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + Number(days || 0)));
  return dt.toISOString().slice(0, 10);
}

export function computeReviewLadderBjt(now = new Date()) {
  const baseDate = typeof now === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(now) ? now : getBjtDateStr(now);
  let cur = baseDate;
  const ladder = LADDER_STEPS.map(stepDays => {
    cur = addDaysYmd(cur, stepDays);
    return { stepDays, dueDate: cur };
  });
  const nextBlindCheck = ladder[0].dueDate;
  const shortDates = ladder.slice(1).map(x => x.dueDate.slice(5).replace('-', '/')).join(' → ');
  const summaryText = `📅 Next blind check: ${nextBlindCheck.slice(5).replace('-', '/')} (+1d) · Review ladder: ${shortDates}`;
  return { baseDate, nextBlindCheck, ladder, summaryText };
}

export function normalizeWordKey(word) {
  return String(word || '').trim().toLowerCase();
}

export function sanitizeMutedWordsMap(map) {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return {};
  const out = {};
  for (const [k, v] of Object.entries(map)) {
    const key = normalizeWordKey(k);
    const val = String(v || '').trim();
    if (key && /^\d{4}-\d{2}-\d{2}$/.test(val)) out[key] = val;
  }
  return out;
}

export function isWordMuted(mutedWordsUntil, word, todayBjt = getBjtDateStr()) {
  const key = normalizeWordKey(word);
  if (!key || !mutedWordsUntil || typeof mutedWordsUntil !== 'object') return false;
  const until = String(mutedWordsUntil[key] || '');
  return /^\d{4}-\d{2}-\d{2}$/.test(until) && until >= todayBjt;
}

export function muteWordForDays(mutedWordsUntil, word, days = 14, todayBjt = getBjtDateStr()) {
  const next = sanitizeMutedWordsMap(mutedWordsUntil);
  const key = normalizeWordKey(word);
  if (!key) return next;
  next[key] = addDaysYmd(todayBjt, Math.max(1, Number(days) || 14));
  return next;
}

export function unmuteWord(mutedWordsUntil, word) {
  const next = sanitizeMutedWordsMap(mutedWordsUntil);
  const key = normalizeWordKey(word);
  if (key) delete next[key];
  return next;
}

export function listActiveMutedWords(mutedWordsUntil, todayBjt = getBjtDateStr()) {
  const clean = sanitizeMutedWordsMap(mutedWordsUntil);
  return Object.entries(clean)
    .filter(([, until]) => until >= todayBjt)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([word, until]) => ({ word, until }));
}

export function createReviewScheduleStrip(now = new Date()) {
  if (typeof document === 'undefined') return null;
  const info = computeReviewLadderBjt(now);
  const strip = document.createElement('div');
  strip.className = 'tiny subtle yd-review-schedule-strip';
  strip.style.marginTop = '6px';
  strip.textContent = info.summaryText;
  return strip;
}
