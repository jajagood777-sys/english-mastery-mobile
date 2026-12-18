// audio-leveler.mjs — v22.4.3
// Real-time per-clip active-RMS loudness equalization + gentle dynamics limiter
// Eliminates word-vs-sentence volume jumps across iOS Safari, Android Chrome, and Desktop.

export const DEFAULT_LEVELER_CONFIG = Object.freeze({
  targetRms: 0.14,         // ~ -17 dBFS active speech target
  silenceThreshold: 0.015, // ignore leading/trailing silence when measuring short word clips
  minGain: 0.45,           // cap downward attenuation (-7 dB)
  maxGain: 2.4,            // cap upward boost (+7.6 dB)
  maxCacheEntries: 160,
});

/**
 * Compute active-speech RMS over Float32Array PCM samples, excluding near-silent padding.
 * Falls back to full-buffer RMS if the entire clip is below silenceThreshold.
 */
export function computeActiveRms(samples, silenceThreshold = DEFAULT_LEVELER_CONFIG.silenceThreshold) {
  if (!samples || !samples.length) return 0;
  let activeSumSq = 0;
  let activeCount = 0;
  let allSumSq = 0;
  const thr = Math.max(0, Number(silenceThreshold) || 0.015);
  for (let i = 0; i < samples.length; i++) {
    const v = Number(samples[i]) || 0;
    const sq = v * v;
    allSumSq += sq;
    if (Math.abs(v) >= thr) {
      activeSumSq += sq;
      activeCount++;
    }
  }
  if (activeCount >= Math.min(64, Math.floor(samples.length * 0.05))) {
    return Math.sqrt(activeSumSq / activeCount);
  }
  return Math.sqrt(allSumSq / samples.length);
}

/**
 * Compute a safe linear gain multiplier to normalize a clip's active RMS to targetRms.
 */
export function computeLevelingGain(activeRms, options = {}) {
  const cfg = { ...DEFAULT_LEVELER_CONFIG, ...(options || {}) };
  const rms = Number(activeRms);
  if (!Number.isFinite(rms) || rms <= 1e-5) return 1.0;
  const raw = cfg.targetRms / rms;
  return Math.round(Math.max(cfg.minGain, Math.min(cfg.maxGain, raw)) * 1000) / 1000;
}

/**
 * Create a lazy Web Audio API loudness leveler for an HTMLAudioElement.
 * Safe in headless/Node tests and iOS Safari (never throws or silences playback on fallback).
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

  function ensureGraph(audioEl) {
    if (unavailable || !audioEl) return false;
    const AC = getAudioContextCtor();
    if (!AC) {
      unavailable = true;
      return false;
    }
    try {
      if (!ctx) {
        ctx = new AC();
        gainNode = ctx.createGain();
        gainNode.gain.value = 1.0;
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -12;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.15;
        gainNode.connect(compressor);
        compressor.connect(ctx.destination);
      }
      if (connectedAudio !== audioEl && typeof ctx.createMediaElementSource === 'function') {
        const src = ctx.createMediaElementSource(audioEl);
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
    if (!ctx || typeof blob.arrayBuffer !== 'function' || typeof ctx.decodeAudioData !== 'function') {
      return 1.0;
    }
    try {
      const ab = await blob.arrayBuffer();
      if (!ab || ab.byteLength < 64) return 1.0;
      const audioBuf = await ctx.decodeAudioData(ab.slice(0));
      if (!audioBuf || !audioBuf.numberOfChannels || !audioBuf.length) return 1.0;
      const ch0 = audioBuf.getChannelData(0);
      const rms = computeActiveRms(ch0, cfg.silenceThreshold);
      const gain = computeLevelingGain(rms, cfg);
      setCache(key, gain);
      return gain;
    } catch {
      return 1.0;
    }
  }

  async function levelForBlob(audioEl, blob, cacheKey = '') {
    if (!ensureGraph(audioEl)) return { applied: false, gain: 1.0 };
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        await ctx.resume();
      }
      const gain = await measureBlobGain(blob, cacheKey);
      const now = ctx.currentTime || 0;
      if (typeof gainNode.gain.setTargetAtTime === 'function') {
        gainNode.gain.setTargetAtTime(gain, now, 0.015);
      } else {
        gainNode.gain.value = gain;
      }
      return { applied: true, gain };
    } catch {
      return { applied: false, gain: 1.0 };
    }
  }

  return {
    levelForBlob,
    measureBlobGain,
    getCacheSize: () => gainCache.size,
  };
}
