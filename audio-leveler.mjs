// audio-leveler.mjs — v22.4.6
// Real-time per-clip relative-gated active-RMS loudness equalization + transparent safety limiter.
// Eliminates word-vs-sentence volume jumps across iOS Safari, Android Chrome, and Desktop.

export const DEFAULT_LEVELER_CONFIG = Object.freeze({
  targetRms: 0.14,         // ~ -17 dBFS active speech target (-16 LUFS equivalent)
  silenceThreshold: 0.015, // absolute silence floor for leading/trailing padding
  relativeGateRatio: 0.316, // -10 dB relative gate (ITU-R BS.1770 style) to ignore inter-word pauses/breaths
  minGain: 0.45,           // cap downward attenuation (-7 dB)
  maxGain: 2.4,            // cap upward boost (+7.6 dB)
  maxPeak: 0.92,           // -0.7 dBFS headroom ceiling to prevent plosive clipping
  maxCacheEntries: 200,
});

/**
 * Compute peak absolute amplitude of PCM samples.
 */
export function computePeakAmplitude(samples) {
  if (!samples || !samples.length) return 0;
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(Number(samples[i]) || 0);
    if (a > peak) peak = a;
  }
  return peak;
}

/**
 * Compute relative-gated active-speech RMS over Float32Array PCM samples.
 * Stage 1: Discard silent head/tail padding below silenceThreshold.
 * Stage 2: Split into short frames and apply a -10 dB relative gate so inter-word
 *          pauses and quiet unvoiced consonants in 3–5s sentences do not bias RMS
 *          downward relative to <1s single-word clips.
 */
export function computeActiveRms(samples, silenceThreshold = DEFAULT_LEVELER_CONFIG.silenceThreshold) {
  if (!samples || !samples.length) return 0;
  const thr = Math.max(0, Number(silenceThreshold) || 0.015);
  const n = samples.length;

  // Stage 1: Trim silent head/tail padding so boundary frames never dilute short word clips
  let firstActive = -1;
  let lastActive = -1;
  let allSumSq = 0;
  for (let i = 0; i < n; i++) {
    const v = Number(samples[i]) || 0;
    allSumSq += v * v;
    if (Math.abs(v) >= thr) {
      if (firstActive === -1) firstActive = i;
      lastActive = i;
    }
  }
  if (firstActive === -1) {
    return Math.sqrt(allSumSq / n);
  }

  const trimmedLen = lastActive - firstActive + 1;
  // For short active spans (< 512 samples), use direct sample-level active RMS
  if (trimmedLen < 512) {
    let activeSumSq = 0;
    let activeCount = 0;
    for (let i = firstActive; i <= lastActive; i++) {
      const v = Number(samples[i]) || 0;
      if (Math.abs(v) >= thr) {
        activeSumSq += v * v;
        activeCount++;
      }
    }
    return activeCount > 0 ? Math.sqrt(activeSumSq / activeCount) : Math.sqrt(allSumSq / n);
  }

  // Stage 2: Frame-level gating (~16–20ms frames at 24kHz) + ITU-R BS.1770 style -10 dB relative gate
  const frameSize = Math.min(480, Math.max(128, Math.floor(trimmedLen / 20)));
  const frameRmsList = [];
  let maxFrameRms = 0;

  for (let start = firstActive; start <= lastActive; start += frameSize) {
    const end = Math.min(lastActive + 1, start + frameSize);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const v = Number(samples[i]) || 0;
      sumSq += v * v;
    }
    const fRms = Math.sqrt(sumSq / (end - start));
    if (fRms >= thr) {
      frameRmsList.push(fRms);
      if (fRms > maxFrameRms) maxFrameRms = fRms;
    }
  }

  if (!frameRmsList.length) {
    return Math.sqrt(allSumSq / n);
  }

  const relFloor = maxFrameRms * DEFAULT_LEVELER_CONFIG.relativeGateRatio;
  let gatedSumSq = 0;
  let gatedCount = 0;
  for (let i = 0; i < frameRmsList.length; i++) {
    const r = frameRmsList[i];
    if (r >= relFloor) {
      gatedSumSq += r * r;
      gatedCount++;
    }
  }
  if (gatedCount > 0) {
    return Math.sqrt(gatedSumSq / gatedCount);
  }
  const fallbackSumSq = frameRmsList.reduce((acc, r) => acc + r * r, 0);
  return Math.sqrt(fallbackSumSq / frameRmsList.length);
}

/**
 * Compute a safe, peak-protected linear gain multiplier to normalize a clip's active RMS to targetRms.
 */
export function computeLevelingGain(activeRms, options = {}) {
  const cfg = { ...DEFAULT_LEVELER_CONFIG, ...(options || {}) };
  const rms = Number(activeRms);
  if (!Number.isFinite(rms) || rms <= 1e-5) return 1.0;
  let gain = cfg.targetRms / rms;
  gain = Math.max(cfg.minGain, Math.min(cfg.maxGain, gain));

  // Optional peak-safe headroom clamp to prevent clipping sharp plosives on boosted quiet clips
  const peak = Number(options?.peak);
  if (Number.isFinite(peak) && peak > 1e-5 && Number.isFinite(cfg.maxPeak) && cfg.maxPeak > 0) {
    const peakCeilingGain = cfg.maxPeak / peak;
    if (gain > peakCeilingGain) {
      gain = Math.max(cfg.minGain, peakCeilingGain);
    }
  }
  return Math.round(gain * 1000) / 1000;
}

/**
 * Create a lazy Web Audio API loudness leveler for an HTMLAudioElement.
 * Safe in headless/Node tests and iOS Safari (never silences playback if AudioContext stays suspended).
 */
export function createAudioLeveler(options = {}) {
  const cfg = { ...DEFAULT_LEVELER_CONFIG, ...(options || {}) };
  const gainCache = new Map();
  let ctx = null;
  let gainNode = null;
  let compressor = null;
  let connectedAudio = null;
  let unavailable = false;

  function getAudioContextCtor() {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  function ensureContext() {
    if (unavailable) return null;
    if (ctx) return ctx;
    const AC = getAudioContextCtor();
    if (!AC) {
      unavailable = true;
      return null;
    }
    try {
      ctx = new AC();
      gainNode = ctx.createGain();
      gainNode.gain.value = 1.0;
      compressor = ctx.createDynamicsCompressor();
      // Transparent safety limiter: passes -16 LUFS / -17 dBFS speech cleanly, catches spikes above -6 dBFS
      compressor.threshold.value = -6;
      compressor.knee.value = 12;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.12;
      gainNode.connect(compressor);
      compressor.connect(ctx.destination);
      return ctx;
    } catch {
      unavailable = true;
      ctx = null;
      return null;
    }
  }

  /**
   * Call synchronously inside a user-gesture handler (e.g. click/tap) so iOS Safari unlocks AudioContext
   * before async IndexedDB clip fetches break the gesture chain.
   */
  function unlock() {
    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    try {
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        void audioCtx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  async function ensureRunningGraph(audioEl) {
    if (unavailable || !audioEl) return false;
    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    try {
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        await audioCtx.resume();
      }
      // Critical iOS Safari guard: never hijack HTMLAudioElement into a suspended AudioContext
      if (audioCtx.state && audioCtx.state !== 'running') {
        return false;
      }
      if (connectedAudio !== audioEl && typeof audioCtx.createMediaElementSource === 'function') {
        const src = audioCtx.createMediaElementSource(audioEl);
        src.connect(gainNode);
        connectedAudio = audioEl;
      }
      return true;
    } catch {
      unavailable = true;
      return false;
    }
  }

  function setCache(key, value) {
    if (!key) return;
    if (gainCache.size >= cfg.maxCacheEntries) {
      const firstKey = gainCache.keys().next().value;
      if (firstKey !== undefined) gainCache.delete(firstKey);
    }
    gainCache.set(key, value);
  }

  async function measureBlobGain(blob, cacheKey = '') {
    if (!blob) return 1.0;
    const key = cacheKey || `${blob.size || 0}:${blob.type || ''}`;
    if (gainCache.has(key)) return gainCache.get(key);
    const audioCtx = ensureContext();
    if (!audioCtx || typeof blob.arrayBuffer !== 'function' || typeof audioCtx.decodeAudioData !== 'function') {
      return 1.0;
    }
    try {
      const ab = await blob.arrayBuffer();
      if (!ab || ab.byteLength < 64) return 1.0;
      const audioBuf = await audioCtx.decodeAudioData(ab.slice(0));
      if (!audioBuf || !audioBuf.numberOfChannels || !audioBuf.length) return 1.0;
      const ch0 = audioBuf.getChannelData(0);
      const rms = computeActiveRms(ch0, cfg.silenceThreshold);
      const peak = computePeakAmplitude(ch0);
      const gain = computeLevelingGain(rms, { ...cfg, peak });
      setCache(key, gain);
      return gain;
    } catch {
      return 1.0;
    }
  }

  async function levelForBlob(audioEl, blob, cacheKey = '') {
    const ready = await ensureRunningGraph(audioEl);
    if (!ready) return { applied: false, gain: 1.0 };
    try {
      const gain = await measureBlobGain(blob, cacheKey);
      const now = ctx.currentTime || 0;
      // Apply immediately before playback starts so the initial syllable never uses the previous clip's gain
      if (typeof gainNode.gain.cancelScheduledValues === 'function') {
        gainNode.gain.cancelScheduledValues(now);
      }
      if (typeof gainNode.gain.setValueAtTime === 'function') {
        gainNode.gain.setValueAtTime(gain, now);
      } else {
        gainNode.gain.value = gain;
      }
      return { applied: true, gain };
    } catch {
      return { applied: false, gain: 1.0 };
    }
  }

  return {
    unlock,
    levelForBlob,
    measureBlobGain,
    getCacheSize: () => gainCache.size,
  };
}
