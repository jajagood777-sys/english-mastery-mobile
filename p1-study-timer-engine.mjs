// p1-study-timer-engine.mjs — v20.8.34
// Pure-additive active study timer & weekly competition leaderboard engine.
// Guarantees that whenever the learner is on an active study/exercise page (visible),
// study time is reliably accrued (auto-resuming after brief iOS screen lock/app switch)
// and aggregated into Beijing Time (Asia/Shanghai) daily & Monday-to-Sunday weekly totals.

export const STUDY_ACTIVE_PAGES = Object.freeze([
  'vocabulary',
  'practice',
  'reading',
  'speech',
  'spelling',
  'complexLab',
  'comicTheater',
  'transfer',
  'storyPractice',
  'companion',
]);

const STUDY_PAGE_SET = new Set(STUDY_ACTIVE_PAGES);
const WEEKDAY_LABELS_ZH = Object.freeze(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);

export function isStudyActivePage(page) {
  return STUDY_PAGE_SET.has(String(page || ''));
}

/**
 * Computes a safe tick delta in milliseconds.
 * Mobile Safari frequently throttles 1s setInterval ticks to 2–4s; using a 5000ms
 * cap prevents silently dropping 30–50% of real study time while still rejecting
 * multi-minute device sleep jumps.
 */
export function computeSafeTickDeltaMs(lastTick, now = Date.now(), maxGapMs = 5000) {
  const from = Number(lastTick);
  const to = Number(now);
  const cap = Math.max(1000, Number(maxGapMs) || 5000);
  if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) return 0;
  return Math.min(cap, to - from);
}

export function bjtDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const ms = d.getTime();
  if (!Number.isFinite(ms)) return '';
  const bjt = new Date(ms + 8 * 3600000);
  const y = bjt.getUTCFullYear();
  const m = String(bjt.getUTCMonth() + 1).padStart(2, '0');
  const day = String(bjt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function sanitizeStudyTimeByDay(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    const ms = Math.max(0, Math.round(Number(v) || 0));
    if (ms > 0) out[k] = ms;
  }
  return out;
}

export function addBjtDailyStudyMs(byDayMap, deltaMs, now = new Date()) {
  const out = sanitizeStudyTimeByDay(byDayMap);
  const add = Math.max(0, Math.round(Number(deltaMs) || 0));
  if (!add) return out;
  const key = bjtDateKey(now);
  if (!key) return out;
  out[key] = (out[key] || 0) + add;
  return out;
}

/**
 * Returns the 7 Beijing Time date keys (YYYY-MM-DD) for Monday through Sunday
 * of the week containing `now`.
 */
export function getBjtWeekDates(now = new Date()) {
  const todayStr = bjtDateKey(now);
  if (!todayStr) return [];
  const [y, m, d] = todayStr.split('-').map(Number);
  // Use UTC noon on the BJT calendar date to avoid DST/offset edge cases
  const anchor = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const jsDay = anchor.getUTCDay(); // 0=Sun, 1=Mon, ... 6=Sat
  const offsetFromMon = (jsDay + 6) % 7;
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(anchor.getTime() + (i - offsetFromMon) * 86400000);
    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
  }
  return dates;
}

function addBucketsToMap(target, buckets, fallbackDay = '', fallbackMs = 0) {
  if (buckets && typeof buckets === 'object' && !Array.isArray(buckets)) {
    let allocated = 0;
    for (const [day, val] of Object.entries(buckets)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
      const ms = Math.max(0, Number(val) || 0);
      if (ms > 0) {
        target[day] = (target[day] || 0) + ms;
        allocated += ms;
      }
    }
    const rem = Math.max(0, (Number(fallbackMs) || 0) - allocated);
    if (rem > 0 && /^\d{4}-\d{2}-\d{2}$/.test(fallbackDay)) {
      target[fallbackDay] = (target[fallbackDay] || 0) + rem;
    }
    return;
  }
  const ms = Math.max(0, Number(fallbackMs) || 0);
  if (ms > 0 && /^\d{4}-\d{2}-\d{2}$/.test(fallbackDay)) {
    target[fallbackDay] = (target[fallbackDay] || 0) + ms;
  }
}

/**
 * Summarizes today's and this week's (Monday–Sunday BJT) total study time across:
 * - Completed sessions (`state.sessions`)
 * - Active un-finished dailyJourney stages (vocabulary, reading, speech, transfer, spelling, complexLab, comicTheater)
 * - Active session (`state.activeSession`)
 * - Active paper story practice (`state.paperStoryPractice`)
 * - Direct study page ticks (`state.studyTimeByDay` — spelling / complexLab / companion)
 */
export function summarizeWeeklyStudyTime(state = {}, now = new Date()) {
  const todayStr = bjtDateKey(now);
  const weekDates = getBjtWeekDates(now);
  const byDay = {};

  const sessions = Array.isArray(state?.sessions) ? state.sessions : [];
  for (const s of sessions) {
    if (!s || typeof s !== 'object') continue;
    const fallbackDay = bjtDateKey(s.endedAt || s.startedAt || '');
    addBucketsToMap(byDay, s.activeByDay, fallbackDay, Number(s.activeMs) || 0);
  }

  if (state?.activeSession && typeof state.activeSession === 'object') {
    const s = state.activeSession;
    const fallbackDay = bjtDateKey(s.startedAt || now);
    addBucketsToMap(byDay, s.activeByDay, fallbackDay, Number(s.activeMs) || 0);
  }

  const j = state?.dailyJourney;
  if (j && typeof j === 'object' && !j.finishedAt) {
    const jDay = bjtDateKey(j.startedAt || now);
    for (const prefix of ['vocabulary', 'reading', 'speech', 'transfer', 'spelling', 'complexLab', 'comicTheater']) {
      addBucketsToMap(byDay, j[`${prefix}ActiveByDay`], jDay, Number(j[`${prefix}Ms`]) || 0);
    }
  }

  const ps = state?.paperStoryPractice;
  if (ps && typeof ps === 'object' && !ps.finishedAt) {
    const psDay = bjtDateKey(ps.startedAt || now);
    addBucketsToMap(byDay, ps.activeByDay, psDay, Number(ps.activeMs) || 0);
  }

  const extra = sanitizeStudyTimeByDay(state?.studyTimeByDay);
  for (const [day, ms] of Object.entries(extra)) {
    byDay[day] = (byDay[day] || 0) + ms;
  }

  const daily = weekDates.map((day, i) => {
    const ms = Math.max(0, Math.round(byDay[day] || 0));
    return {
      day,
      label: WEEKDAY_LABELS_ZH[i] || day.slice(5),
      ms,
      minutes: Math.round(ms / 60000),
      isToday: day === todayStr,
    };
  });

  const todayMs = Math.max(0, Math.round(byDay[todayStr] || 0));
  const weekMs = daily.reduce((sum, row) => sum + row.ms, 0);

  return {
    todayKey: todayStr,
    todayMs,
    todayMinutes: Math.round(todayMs / 60000),
    weekMs,
    weekMinutes: Math.round(weekMs / 60000),
    daily,
  };
}

export function formatStudyDurationZh(ms) {
  const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m ${String(secs).padStart(2, '0')}s`;
  return `${secs}s`;
}

export function createWeeklyStudyLeaderboardCard(summary, { nowLabel = 'Mon–Now (BJT) · Auto-resumes seamlessly' } = {}) {
  if (typeof document === 'undefined') return null;
  const card = document.createElement('section');
  card.className = 'panel soft yd-weekly-timer-card';
  card.setAttribute('data-weekly-timer-card', '1');

  const eyebrow = document.createElement('div');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = '🏆 WEEKLY STUDY TIME · LEADERBOARD';

  const title = document.createElement('h3');
  title.className = 'yd-weekly-timer-total';
  title.textContent = `This Week: ${formatStudyDurationZh(summary?.weekMs || 0)}`;

  const sub = document.createElement('p');
  sub.className = 'tiny subtle';
  sub.textContent = `Today: ${formatStudyDurationZh(summary?.todayMs || 0)} · ${nowLabel}`;

  const bars = document.createElement('div');
  bars.className = 'yd-weekly-bars';
  const daily = Array.isArray(summary?.daily) ? summary.daily : [];
  const maxMs = Math.max(600000, ...daily.map(d => d.ms || 0)); // at least 10m scale

  for (const row of daily) {
    const col = document.createElement('div');
    col.className = `yd-weekly-bar-col${row.isToday ? ' is-today' : ''}`;

    const val = document.createElement('span');
    val.className = 'yd-weekly-bar-val';
    val.textContent = row.ms >= 60000 ? `${row.minutes}m` : row.ms > 0 ? '<1m' : '0';

    const track = document.createElement('div');
    track.className = 'yd-weekly-bar-track';
    const fill = document.createElement('div');
    fill.className = 'yd-weekly-bar-fill';
    const pct = row.ms > 0 ? Math.max(8, Math.min(100, Math.round((row.ms / maxMs) * 100))) : 0;
    fill.style.height = `${pct}%`;
    track.append(fill);

    const lbl = document.createElement('span');
    lbl.className = 'yd-weekly-bar-lbl';
    lbl.textContent = row.isToday ? 'Today' : row.label;

    col.append(val, track, lbl);
    bars.append(col);
  }

  card.append(eyebrow, title, sub, bars);
  return card;
}
