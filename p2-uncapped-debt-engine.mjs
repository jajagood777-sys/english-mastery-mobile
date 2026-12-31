// v22.48.0 — Uncapped Debt-Clearing & Stop-Anytime Partial-Session Engine
// Pure ESM, zero dependencies, 0 CJK, strict CSP-safe.
// Supports paperless web-first uncapped review queues (500+ items), pure-R FSRS-6
// energy triage (Descending R protect / Ascending R deep / Pack order),
// 10-card rolling momentum bursts, QuotaExceededError-safe mid-stage checkpoints,
// stop-anytime partial-session FSRS credit, and non-blocking scheduler.yield().

export const UNCAPPED_ENGINE_VERSION = '22.48.0';
export const DEFAULT_BURST_SIZE = 10;
export const DEFAULT_FSRS6_W20 = 0.1542;
export const CHECKPOINT_STORAGE_KEY = 'yandao_uncapped_midstage_checkpoint_v1';
export const TRIAGE_MODES = Object.freeze(['protect', 'deep', 'pack']);

/**
 * Format a Date into YYYY-MM-DD in Asia/Shanghai using formatToParts()
 * (safe across Node 18 ICU builds and all mobile browsers).
 */
export function formatBjtDateParts(input = new Date()) {
  const dt = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(dt.getTime())) return '1970-01-01';
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(dt);
  const map = {};
  for (const p of parts) {
    if (p.type === 'year' || p.type === 'month' || p.type === 'day') {
      map[p.type] = p.value;
    }
  }
  return `${map.year || '1970'}-${map.month || '01'}-${map.day || '01'}`;
}

/**
 * Exact FSRS-6 power-law retrievability:
 * R(t, S) = (1 + (0.9^(-1/w20) - 1) * t / S)^(-w20)
 */
export function computeFsrs6Retrievability(elapsedDays, stabilityDays, w20 = DEFAULT_FSRS6_W20) {
  const t = Number(elapsedDays);
  const s = Number(stabilityDays);
  if (!Number.isFinite(s) || s <= 0) return 0;
  if (!Number.isFinite(t) || t <= 0) return 1;
  const decay = Number.isFinite(Number(w20)) && Number(w20) > 0 ? Number(w20) : DEFAULT_FSRS6_W20;
  const factor = Math.pow(0.9, -1 / decay) - 1;
  const r = Math.pow(1 + (factor * t) / s, -decay);
  if (!Number.isFinite(r)) return 0;
  return Math.max(0, Math.min(1, r));
}

function isNumericInput(value) {
  if (value === null || value === undefined || typeof value === 'boolean') return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  return Number.isFinite(Number(value));
}

function resolveItemRetrievability(item, nowMs = Date.now(), w20 = DEFAULT_FSRS6_W20) {
  if (!item || typeof item !== 'object') return 0.5;
  if (isNumericInput(item.retrievability)) {
    return Math.max(0, Math.min(1, Number(item.retrievability)));
  }
  const s = Number(item.S ?? item.S_days ?? item.stability ?? item.fsrs?.S ?? item.fsrs?.stability ?? 0);
  if (!Number.isFinite(s) || s <= 0) return 0.5;
  let elapsed = Number(item.elapsedDays ?? item.elapsed_days);
  if (!Number.isFinite(elapsed)) {
    const lastStr = item.last_reviewed || item.lastReviewed || item.fsrs?.last_reviewed;
    if (lastStr) {
      const parsed = Date.parse(String(lastStr));
      if (Number.isFinite(parsed)) {
        elapsed = Math.max(0, (nowMs - parsed) / 86400000);
      }
    }
  }
  if (!Number.isFinite(elapsed)) elapsed = s;
  return computeFsrs6Retrievability(elapsed, s, w20);
}

/**
 * Pure-R FSRS-6 Energy-Triage Queue Sorter with ZERO artificial item-count cap.
 * - 'protect': Descending pure R (saves near-threshold cards first; quick momentum).
 * - 'deep': Ascending pure R (oldest forgotten debt first; maximum spacing bonus).
 * - 'pack': Preserves original pack order.
 * Never truncates items when cap is null/undefined (uncapped by default).
 */
export function triageBacklogQueue(items = [], { mode = 'protect', nowMs = Date.now(), w20 = DEFAULT_FSRS6_W20 } = {}) {
  const list = Array.isArray(items) ? items.slice() : [];
  const normalizedMode = TRIAGE_MODES.includes(mode) ? mode : 'protect';
  if (normalizedMode === 'pack' || list.length <= 1) {
    return {
      mode: normalizedMode,
      uncapped: true,
      totalCount: list.length,
      items: list,
    };
  }
  const decorated = list.map((item, idx) => ({
    item,
    idx,
    r: resolveItemRetrievability(item, nowMs, w20),
  }));
  decorated.sort((a, b) => {
    const diff = normalizedMode === 'protect' ? (b.r - a.r) : (a.r - b.r);
    if (Math.abs(diff) > 1e-9) return diff;
    return a.idx - b.idx;
  });
  return {
    mode: normalizedMode,
    uncapped: true,
    totalCount: decorated.length,
    items: decorated.map((d) => d.item),
  };
}

/**
 * Rolling 10-card Momentum Burst Progress for uncapped queues.
 * Prevents 500+ backlog anxiety by framing progress in light 10-card bursts.
 */
export function computeBurstProgress(completedCount = 0, totalCount = 0, burstSize = DEFAULT_BURST_SIZE) {
  const safeBurst = Math.max(1, Math.floor(Number(burstSize) || DEFAULT_BURST_SIZE));
  const safeTotal = Math.max(0, Math.floor(Number(totalCount) || 0));
  const safeDone = Math.max(0, Math.min(safeTotal || Infinity, Math.floor(Number(completedCount) || 0)));
  const remaining = Math.max(0, safeTotal - safeDone);
  const burstsCompleted = Math.floor(safeDone / safeBurst);
  const inBurstDone = safeDone % safeBurst;
  const isBurstBoundary = safeDone > 0 && inBurstDone === 0;
  const currentBurstNumber = burstsCompleted + 1;
  const currentBurstTarget = safeTotal > 0 ? Math.min(safeBurst, remaining + inBurstDone) : safeBurst;
  const burstRatio = currentBurstTarget > 0 ? Math.min(1, (isBurstBoundary ? safeBurst : inBurstDone) / currentBurstTarget) : 0;
  const overallRatio = safeTotal > 0 ? Math.min(1, safeDone / safeTotal) : 0;
  return {
    completedCount: safeDone,
    totalCount: safeTotal,
    remainingCount: remaining,
    burstSize: safeBurst,
    burstsCompleted,
    currentBurstNumber,
    inBurstDone: isBurstBoundary ? safeBurst : inBurstDone,
    currentBurstTarget,
    isBurstBoundary,
    burstRatio: Number(burstRatio.toFixed(4)),
    overallRatio: Number(overallRatio.toFixed(4)),
    label: safeTotal > 0
      ? `Burst #${currentBurstNumber} · ${isBurstBoundary ? safeBurst : inBurstDone}/${currentBurstTarget} · ${safeDone}/${safeTotal} cleared`
      : `Burst #${currentBurstNumber} · ${safeDone} cleared`,
  };
}

/**
 * Non-blocking main-thread yield helper (scheduler.yield with setTimeout(0) fallback).
 */
export function yieldToMain() {
  if (typeof globalThis !== 'undefined' && globalThis.scheduler && typeof globalThis.scheduler.yield === 'function') {
    return globalThis.scheduler.yield();
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Process an uncapped array in non-blocking chunks without freezing mobile INP.
 */
export async function processUncappedInChunks(items = [], fn, { chunkSize = 40 } = {}) {
  const list = Array.isArray(items) ? items : [];
  const step = Math.max(1, Math.floor(Number(chunkSize) || 40));
  const results = [];
  for (let i = 0; i < list.length; i += step) {
    const end = Math.min(list.length, i + step);
    for (let j = i; j < end; j++) {
      results.push(fn(list[j], j));
    }
    if (end < list.length) {
      await yieldToMain();
    }
  }
  return results;
}

/**
 * QuotaExceededError-safe mid-stage checkpoint persistence (for visibilitychange / pagehide).
 * Never throws on storage quota failure; returns structured status for aria-live feedback.
 */
export function saveMidStageCheckpoint(snapshot, storage = null, key = CHECKPOINT_STORAGE_KEY) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store || !snapshot || typeof snapshot !== 'object') {
    return { saved: false, reason: 'unavailable', quotaExceeded: false };
  }
  const rawDt = snapshot.savedAt !== undefined && snapshot.savedAt !== null && snapshot.savedAt !== ''
    ? new Date(snapshot.savedAt)
    : new Date();
  const safeDt = Number.isNaN(rawDt.getTime()) ? new Date() : rawDt;
  const payload = {
    version: UNCAPPED_ENGINE_VERSION,
    packId: String(snapshot.packId || ''),
    stage: String(snapshot.stage || ''),
    itemIndex: Math.max(0, Math.floor(Number(snapshot.itemIndex) || 0)),
    completedCount: Math.max(0, Math.floor(Number(snapshot.completedCount) || 0)),
    totalItems: Math.max(0, Math.floor(Number(snapshot.totalItems) || 0)),
    triageMode: TRIAGE_MODES.includes(snapshot.triageMode) ? snapshot.triageMode : 'protect',
    bjtDate: formatBjtDateParts(safeDt),
    savedAtIso: safeDt.toISOString(),
  };
  try {
    store.setItem(key, JSON.stringify(payload));
    return { saved: true, reason: 'ok', quotaExceeded: false, payload };
  } catch (err) {
    const isQuota = Boolean(
      err && (
        err.name === 'QuotaExceededError' ||
        err.code === 22 ||
        err.code === 1014 ||
        /quota/i.test(String(err.message || ''))
      )
    );
    return {
      saved: false,
      reason: isQuota ? 'quota_exceeded' : 'storage_error',
      quotaExceeded: isQuota,
      errorMessage: String(err?.message || 'Storage write failed'),
    };
  }
}

export function loadMidStageCheckpoint(storage = null, key = CHECKPOINT_STORAGE_KEY) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.stage) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearMidStageCheckpoint(storage = null, key = CHECKPOINT_STORAGE_KEY) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!store) return false;
  try {
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Create/update live uncapped debt-clearing session tracker state.
 */
export function createUncappedDebtState({
  triageMode = 'protect',
  burstSize = DEFAULT_BURST_SIZE,
  totalItems = 0,
} = {}) {
  return {
    version: UNCAPPED_ENGINE_VERSION,
    uncappedMode: true,
    triageMode: TRIAGE_MODES.includes(triageMode) ? triageMode : 'protect',
    burstSize: Math.max(1, Math.floor(Number(burstSize) || DEFAULT_BURST_SIZE)),
    totalItems: Math.max(0, Math.floor(Number(totalItems) || 0)),
    gradedCount: 0,
    rSumCleared: 0,
    rSamplesCleared: 0,
    partialExports: 0,
    checkpointSaves: 0,
    quotaFallbacks: 0,
    bjtDate: formatBjtDateParts(new Date()),
  };
}

export function recordUncappedGradedItem(state, { retrievability = null } = {}) {
  const s = state && typeof state === 'object' ? state : createUncappedDebtState();
  s.gradedCount = Math.max(0, Number(s.gradedCount || 0)) + 1;
  if (isNumericInput(retrievability)) {
    const r = Math.max(0, Math.min(1, Number(retrievability)));
    s.rSumCleared = Number(s.rSumCleared || 0) + r;
    s.rSamplesCleared = Number(s.rSamplesCleared || 0) + 1;
  }
  return s;
}

/**
 * Summarize uncapped debt-clearing & partial-session credit for Battle Report JSON & Markdown.
 * Unseen remaining items are strictly unpenalized (zero penalty on early stop).
 */
export function summarizeUncappedDebtEvidence(state, { totalItemsOverride = null, gradedOverride = null, partialExit = null } = {}) {
  if (!state || typeof state !== 'object') return null;
  const totalItems = Math.max(
    0,
    Math.floor(Number(totalItemsOverride !== null ? totalItemsOverride : (state.totalItems || 0)))
  );
  const gradedCount = Math.max(
    0,
    Math.floor(Number(gradedOverride !== null ? gradedOverride : (state.gradedCount || 0)))
  );
  const remainingUnseen = Math.max(0, totalItems - gradedCount);
  const burst = computeBurstProgress(gradedCount, totalItems, state.burstSize || DEFAULT_BURST_SIZE);
  const avgR = Number(state.rSamplesCleared || 0) > 0
    ? Number((Number(state.rSumCleared || 0) / Number(state.rSamplesCleared)).toFixed(3))
    : null;
  const isPartial = partialExit !== null ? Boolean(partialExit) : (totalItems > 0 && gradedCount > 0 && remainingUnseen > 0);
  return {
    version: UNCAPPED_ENGINE_VERSION,
    uncapped_mode: Boolean(state.uncappedMode !== false),
    triage_mode: TRIAGE_MODES.includes(state.triageMode) ? state.triageMode : 'protect',
    total_items: totalItems,
    graded_count: gradedCount,
    remaining_unseen_unpenalized: remainingUnseen,
    burst_size: burst.burstSize,
    bursts_completed: burst.burstsCompleted,
    partial_exit: isPartial,
    avg_r_cleared: avgR,
    partial_exports: Math.max(0, Math.floor(Number(state.partialExports || 0))),
    checkpoint_saves: Math.max(0, Math.floor(Number(state.checkpointSaves || 0))),
    quota_fallbacks: Math.max(0, Math.floor(Number(state.quotaFallbacks || 0))),
    bjt_date: String(state.bjtDate || formatBjtDateParts(new Date())),
  };
}

export function formatUncappedDebtLabel(summary) {
  if (!summary || typeof summary !== 'object') return '';
  const modeLabel = summary.triage_mode === 'deep'
    ? 'Deep R↑'
    : (summary.triage_mode === 'pack' ? 'Pack Order' : 'Protect R↓');
  const scope = summary.partial_exit ? 'Partial Checkout' : 'Uncapped Debt Clearing';
  const progress = summary.total_items > 0
    ? `${summary.graded_count}/${summary.total_items} cleared (${summary.remaining_unseen_unpenalized} unseen unpenalized)`
    : `${summary.graded_count} cleared`;
  return `${scope} · ${modeLabel} · ${progress} · ${summary.bursts_completed} bursts`;
}
