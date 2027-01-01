/**
 * YanDao v22.52.0 — Successive-Relearning Criterion Gate & Implicit Metacognitive Calibration Engine
 *
 * Pure ESM, zero dependencies, zero CJK, strict-CSP safe, offline-first.
 * Grounded in 2025-2026 SLA & cognitive science research:
 * - Rawson & Dunlosky (2022) & Fordyce et al. (2025, JML): intra-session learn-to-criterion + cross-day spaced relearning
 * - Serrano & Pellicer-Sanchez (2026, Applied Psycholinguistics): stabilize in same context (>=2 clean days) before varied-context transfer
 * - Zhang (2026, Frontiers in Psychology): implicit fluency/latency calibration bias (JOL - actual) & Brier score
 */

export const SR_CALIBRATION_VERSION = '22.52.0';
export const SR_MAX_REQUEUE_PER_ITEM = 2;
export const SR_MIN_REQUEUE_LAG = 4;
export const SR_CALIBRATION_WINDOW = 30;
export const SR_CALIBRATION_MIN_SAMPLES = 10;
export const SR_MIN_LATENCY_MS = 350;
export const SR_MAX_LATENCY_MS = 60000;
export const SR_MAX_CRITERION_DAYS = 4;

const BJT_DATE_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

/**
 * Clamp a numeric value safely into [min, max].
 */
function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

/**
 * Format a timestamp into Beijing Time (Asia/Shanghai) YYYY-MM-DD.
 */
export function bjtDateKey(nowMs = Date.now()) {
  const ts = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  try {
    const parts = BJT_DATE_FMT.formatToParts(new Date(ts));
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  } catch {
    // Fallback to fixed UTC+8 offset (Asia/Shanghai has no DST).
  }
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

/**
 * Compute median of a numeric array (0 when empty).
 */
export function computeMedian(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  const sorted = values
    .map(Number)
    .filter((v) => Number.isFinite(v) && v > 0)
    .sort((a, b) => a - b);
  if (sorted.length === 0) return 0;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Compute implicit confidence/fluency estimate c_hat in [0.05, 0.95] from
 * prior rating signal and relative response latency (no extra buttons).
 *
 * @param {{ status?: string, latencyMs?: number, medianLatencyMs?: number, priorConfidence?: number }} input
 */
export function computeImplicitConfidence({
  status = 'V',
  latencyMs = 0,
  medianLatencyMs = 0,
  priorConfidence = null
} = {}) {
  const basePrior = Number.isFinite(Number(priorConfidence))
    ? clamp(priorConfidence, 0.05, 0.95)
    : (status === 'K' ? 0.85 : status === 'V' ? 0.50 : 0.15);

  const lat = Number(latencyMs);
  const med = Number(medianLatencyMs);
  let fluencyAdj = 0;
  if (Number.isFinite(lat) && lat >= SR_MIN_LATENCY_MS && Number.isFinite(med) && med >= SR_MIN_LATENCY_MS) {
    fluencyAdj = clamp((med - lat) / (2 * med), -0.15, 0.15);
  }
  return Number(clamp(basePrior + fluencyAdj, 0.05, 0.95).toFixed(4));
}

/**
 * Create an empty calibration state container.
 */
export function createEmptySrCalibrationState() {
  return {
    version: SR_CALIBRATION_VERSION,
    items: {},
    calBuf: []
  };
}

/**
 * Normalize persisted calibration state safely (tolerant of corrupt/legacy data).
 */
export function normalizeSrCalibrationState(raw) {
  const base = createEmptySrCalibrationState();
  if (!raw || typeof raw !== 'object') return base;

  const srcItems = raw.items && typeof raw.items === 'object' ? raw.items : {};
  for (const [key, val] of Object.entries(srcItems)) {
    if (!key || !val || typeof val !== 'object') continue;
    const cd = Array.isArray(val.cd)
      ? [...new Set(val.cd.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].slice(-SR_MAX_CRITERION_DAYS)
      : [];
    const cs = Math.max(0, Math.min(999, Math.floor(Number(val.cs) || 0)));
    const ct = cd.length >= 2 && cs >= 2 ? 1 : 0;
    base.items[String(key)] = { cd, cs, ct };
  }

  if (Array.isArray(raw.calBuf)) {
    base.calBuf = raw.calBuf
      .filter((e) => e && typeof e === 'object' && Number.isFinite(Number(e.c)))
      .slice(-SR_CALIBRATION_WINDOW)
      .map((e) => ({
        c: Number(clamp(e.c, 0.05, 0.95).toFixed(4)),
        y: Number(e.y) >= 1 ? 1 : 0,
        l: Number.isFinite(Number(e.l)) ? Math.max(0, Math.min(SR_MAX_LATENCY_MS, Math.round(Number(e.l)))) : 0,
        t: Number.isFinite(Number(e.t)) ? Math.max(0, Math.round(Number(e.t))) : 0
      }));
  }
  return base;
}

/**
 * Record one trial outcome into the calibration ring buffer and per-item
 * cross-day successive-relearning state.
 *
 * Returns a fresh normalized summary plus the updated state object.
 */
export function recordSrTrialOutcome(state, {
  itemKey = '',
  status = 'V',
  latencyMs = 0,
  skipped = false,
  isRequeue = false,
  nowMs = Date.now(),
  priorConfidence = null
} = {}) {
  const next = normalizeSrCalibrationState(state);
  const key = String(itemKey || '').trim().toLowerCase();
  const outcome = status === 'K' ? 1 : 0;
  const dateStr = bjtDateKey(nowMs);

  let sampleRecorded = false;
  let cHat = null;

  // Exclude accidental double-taps (<350ms) and skipped items from calibration bias.
  const lat = Number(latencyMs);
  if (!skipped && Number.isFinite(lat) && lat >= SR_MIN_LATENCY_MS && lat <= SR_MAX_LATENCY_MS) {
    const recentLatencies = next.calBuf.map((e) => e.l).filter((v) => v >= SR_MIN_LATENCY_MS);
    const medianLat = computeMedian(recentLatencies);
    cHat = computeImplicitConfidence({ status, latencyMs: lat, medianLatencyMs: medianLat, priorConfidence });
    next.calBuf.push({ c: cHat, y: outcome, l: Math.round(lat), t: Math.round(Number(nowMs) || Date.now()) });
    if (next.calBuf.length > SR_CALIBRATION_WINDOW) {
      next.calBuf = next.calBuf.slice(-SR_CALIBRATION_WINDOW);
    }
    sampleRecorded = true;
  }

  let itemRecord = key ? (next.items[key] || { cd: [], cs: 0, ct: 0 }) : null;
  if (key && itemRecord) {
    if (outcome === 1 && !skipped) {
      if (!itemRecord.cd.includes(dateStr)) {
        itemRecord.cd = [...itemRecord.cd, dateStr].slice(-SR_MAX_CRITERION_DAYS);
      }
      if (!isRequeue) {
        itemRecord.cs = Math.min(999, itemRecord.cs + 1);
      }
    } else if (outcome === 0) {
      // Lapse resets same-context streak and drops transfer tier back to stabilization.
      itemRecord.cs = 0;
    }
    itemRecord.ct = itemRecord.cd.length >= 2 && itemRecord.cs >= 2 ? 1 : 0;
    next.items[key] = itemRecord;
  }

  return {
    state: next,
    sampleRecorded,
    cHat,
    itemRecord
  };
}

/**
 * Determine whether a missed/vague item should be re-queued intra-session
 * to satisfy Rawson & Dunlosky's learn-to-criterion rule.
 *
 * Uses a minimum lag of 4 items and caps requeues at 2 per item per session
 * so mobile sessions never stall.
 */
export function planIntraSessionRequeue({
  queue = [],
  currentIndex = 0,
  itemId = '',
  status = 'V',
  requeueCounts = {},
  minLag = SR_MIN_REQUEUE_LAG,
  maxPerItem = SR_MAX_REQUEUE_PER_ITEM
} = {}) {
  const safeQueue = Array.isArray(queue) ? queue.slice() : [];
  const counts = requeueCounts && typeof requeueCounts === 'object' ? { ...requeueCounts } : {};
  const id = String(itemId || '');

  if (!id || status === 'K') {
    return { queue: safeQueue, requeueCounts: counts, inserted: false, insertAt: -1 };
  }
  const prevCount = Math.max(0, Math.floor(Number(counts[id]) || 0));
  if (prevCount >= maxPerItem) {
    return { queue: safeQueue, requeueCounts: counts, inserted: false, insertAt: -1 };
  }

  const safeIdx = Math.max(0, Math.floor(Number(currentIndex) || 0));
  const lag = Math.max(1, Math.floor(Number(minLag) || SR_MIN_REQUEUE_LAG));
  const insertAt = Math.min(safeQueue.length, safeIdx + lag + 1);

  // Avoid immediately adjacent duplicate of the same item.
  if (safeQueue[insertAt - 1] === id || safeQueue[insertAt] === id) {
    return { queue: safeQueue, requeueCounts: counts, inserted: false, insertAt: -1 };
  }

  safeQueue.splice(insertAt, 0, id);
  counts[id] = prevCount + 1;
  return { queue: safeQueue, requeueCounts: counts, inserted: true, insertAt };
}

/**
 * Compute rolling calibration metrics (signed bias & Brier score) and
 * cross-day stabilization/transfer counts from the state.
 */
export function summarizeSrCalibration(state) {
  const norm = normalizeSrCalibrationState(state);
  const buf = norm.calBuf;
  const n = buf.length;

  let bias = 0;
  let brier = 0;
  if (n > 0) {
    let sumBias = 0;
    let sumSq = 0;
    for (const e of buf) {
      const diff = e.c - e.y;
      sumBias += diff;
      sumSq += diff * diff;
    }
    bias = Number((sumBias / n).toFixed(4));
    brier = Number((sumSq / n).toFixed(4));
  }

  let calState = 'collecting';
  if (n >= SR_CALIBRATION_MIN_SAMPLES) {
    if (bias > 0.12) calState = 'over';
    else if (bias < -0.12) calState = 'under';
    else calState = 'aligned';
  }

  const values = Object.values(norm.items);
  let transferReady = 0;
  let stabilizing = 0;
  for (const rec of values) {
    if (rec.ct === 1) transferReady += 1;
    else stabilizing += 1;
  }

  return {
    samples: n,
    bias,
    brier,
    calState,
    trackedItems: values.length,
    stabilizing,
    transferReady
  };
}

/**
 * Format a compact English-only status label for the calibration pill.
 * Zero CJK characters.
 */
export function formatSrCalibrationLabel(summary) {
  const s = summary && typeof summary === 'object' ? summary : summarizeSrCalibration(null);
  if (s.calState === 'collecting') {
    return `Cal: Collecting (${s.samples}/${SR_CALIBRATION_MIN_SAMPLES})`;
  }
  const pct = Math.round(Math.abs(s.bias) * 100);
  const sign = s.bias >= 0 ? '+' : '-';
  const tag = s.calState === 'over' ? 'Over' : s.calState === 'under' ? 'Under' : 'Aligned';
  return `Cal: ${sign}${pct}% ${tag} · Brier ${s.brier.toFixed(2)}`;
}
