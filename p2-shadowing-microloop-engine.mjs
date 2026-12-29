/**
 * YanDao v22.17.0 — Stage 6 Zero-Button Tap/Hold 0.8x preservesPitch Sentence Micro-Loop
 * & Stage 5 Adaptive-Noise-Floor RMS Prosody / Silence-Gated Auto-Echo Engine
 *
 * Pure ESM, zero external dependencies, 0 CJK.
 * Grounded in 2025-2026 Web Audio & L2 Shadowing research:
 *   - Direct <audio> preservesPitch=true + 0.8x hold-to-loop on existing Synced Subtitle rows
 *     (zero extra buttons/cards; avoids Safari WebKit createMediaElementSource 302/CORS silence bugs)
 *   - Adaptive-noise-floor RMS VAD with hysteresis + 1.2s silence-gated auto-echo stop
 *   - DPR-scaled Canvas 2D rolling RMS stress/weak-form energy contour inside .listening-speaking-studio
 */

export const SHADOWING_MICROLOOP_VERSION = '22.17.0';

export const MICROLOOP_DEFAULTS = Object.freeze({
  holdThresholdMs: 250,
  slowRate: 0.8,
  minSpanSec: 0.35,
  minRmsThreshold: 0.015,
  onsetMultiplier: 2.5,
  offsetMultiplier: 1.6,
  minSpeechMs: 350,
  silenceAutoStopMs: 1200,
  envelopeBins: 48
});

export function clampNumber(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

export function applyPitchSafePlaybackRate(audioEl, rate = 1.0) {
  if (!audioEl || typeof audioEl !== 'object') return false;
  const safeRate = clampNumber(Number(rate), 0.5, 2.0);
  try {
    if ('preservesPitch' in audioEl) audioEl.preservesPitch = true;
    if ('webkitPreservesPitch' in audioEl) audioEl.webkitPreservesPitch = true;
    if ('mozPreservesPitch' in audioEl) audioEl.mozPreservesPitch = true;
    audioEl.playbackRate = safeRate;
    return true;
  } catch {
    return false;
  }
}

export function resolveMicroLoopBounds(seg = null, durationSec = 0) {
  const dur = Number.isFinite(Number(durationSec)) && Number(durationSec) > 0 ? Number(durationSec) : 0;
  const startRaw = Number(seg?.startSec ?? seg?.start ?? 0);
  const endRaw = Number(seg?.endSec ?? seg?.end ?? (startRaw + 3.0));
  const startSec = clampNumber(startRaw, 0, Math.max(0, dur > 0 ? dur - 0.1 : startRaw));
  const minEnd = startSec + MICROLOOP_DEFAULTS.minSpanSec;
  let endSec = Number.isFinite(endRaw) && endRaw > startSec ? endRaw : minEnd;
  if (dur > 0) endSec = Math.min(dur, Math.max(minEnd, endSec));
  return {
    startSec: Math.round(startSec * 1000) / 1000,
    endSec: Math.round(endSec * 1000) / 1000
  };
}

/**
 * Wires zero-button press-and-hold (0.8x preservesPitch) sentence micro-loop
 * directly onto an existing Stage 6 Synced Subtitle row element.
 */
export function attachSubtitleHoldMicroLoop({
  rowEl,
  audioEl,
  seg,
  holdThresholdMs = MICROLOOP_DEFAULTS.holdThresholdMs,
  slowRate = MICROLOOP_DEFAULTS.slowRate,
  onStart = null,
  onStop = null,
  stats = null
} = {}) {
  if (!rowEl || !audioEl || typeof rowEl.addEventListener !== 'function') {
    return { detach() {} };
  }

  let holdTimer = null;
  let looping = false;
  let startedAt = 0;
  let prevRate = 1.0;
  let bounds = { startSec: 0, endSec: 3.0 };

  const onTimeUpdate = () => {
    if (!looping) return;
    if (Number(audioEl.currentTime || 0) >= bounds.endSec - 0.04) {
      audioEl.currentTime = bounds.startSec;
    }
  };

  const stopLoop = () => {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    if (!looping) return;
    looping = false;
    const heldMs = Math.max(0, Date.now() - startedAt);
    if (typeof audioEl.removeEventListener === 'function') {
      audioEl.removeEventListener('timeupdate', onTimeUpdate);
    }
    applyPitchSafePlaybackRate(audioEl, prevRate || 1.0);
    rowEl.classList?.remove('is-microlooping');
    if (stats && typeof stats === 'object') {
      stats.microLoopCount = Number(stats.microLoopCount || 0) + 1;
      stats.slowLoops08x = Number(stats.slowLoops08x || 0) + 1;
      stats.totalHoldMs = Number(stats.totalHoldMs || 0) + heldMs;
    }
    onStop?.({ heldMs, bounds });
  };

  const onPointerDown = (ev) => {
    if (ev && ev.button && ev.button !== 0) return;
    if (!Number.isFinite(audioEl.duration) || audioEl.duration <= 0) return;
    bounds = resolveMicroLoopBounds(seg, audioEl.duration);
    holdTimer = setTimeout(() => {
      holdTimer = null;
      looping = true;
      startedAt = Date.now();
      prevRate = Number(audioEl.playbackRate) || 1.0;
      applyPitchSafePlaybackRate(audioEl, slowRate);
      audioEl.currentTime = bounds.startSec;
      if (typeof audioEl.addEventListener === 'function') {
        audioEl.addEventListener('timeupdate', onTimeUpdate);
      }
      rowEl.classList?.add('is-microlooping');
      if (audioEl.paused && typeof audioEl.play === 'function') {
        Promise.resolve(audioEl.play()).catch(() => {});
      }
      onStart?.({ slowRate, bounds });
    }, Math.max(120, Number(holdThresholdMs) || MICROLOOP_DEFAULTS.holdThresholdMs));
  };

  const onContextMenu = (ev) => {
    if (looping && ev && typeof ev.preventDefault === 'function') ev.preventDefault();
  };

  rowEl.addEventListener('pointerdown', onPointerDown);
  rowEl.addEventListener('pointerup', stopLoop);
  rowEl.addEventListener('pointercancel', stopLoop);
  rowEl.addEventListener('pointerleave', stopLoop);
  rowEl.addEventListener('contextmenu', onContextMenu);

  return {
    detach() {
      stopLoop();
      rowEl.removeEventListener('pointerdown', onPointerDown);
      rowEl.removeEventListener('pointerup', stopLoop);
      rowEl.removeEventListener('pointercancel', stopLoop);
      rowEl.removeEventListener('pointerleave', stopLoop);
      rowEl.removeEventListener('contextmenu', onContextMenu);
    }
  };
}

/**
 * Computes root-mean-square energy of PCM float samples in [-1, 1].
 */
export function computeFrameRms(samples) {
  if (!samples || !samples.length) return 0;
  let sumSq = 0;
  let count = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = Number(samples[i]);
    if (!Number.isFinite(v)) continue;
    sumSq += v * v;
    count += 1;
  }
  return count > 0 ? Math.sqrt(sumSq / count) : 0;
}

export function rmsToDb(rms) {
  const safe = Math.max(1e-6, Number.isFinite(rms) ? rms : 0);
  return Math.round(20 * Math.log10(safe) * 10) / 10;
}

/**
 * Adaptive-noise-floor RMS VAD with hysteresis and silence-gated auto-echo stop.
 */
export function createAdaptiveNoiseFloorTracker(opts = {}) {
  const minThreshold = clampNumber(Number(opts.minRmsThreshold ?? MICROLOOP_DEFAULTS.minRmsThreshold), 0.002, 0.25);
  const onsetMult = clampNumber(Number(opts.onsetMultiplier ?? MICROLOOP_DEFAULTS.onsetMultiplier), 1.3, 6.0);
  const offsetMult = clampNumber(Number(opts.offsetMultiplier ?? MICROLOOP_DEFAULTS.offsetMultiplier), 1.1, onsetMult);
  const minSpeechMs = Math.max(100, Number(opts.minSpeechMs ?? MICROLOOP_DEFAULTS.minSpeechMs));
  const silenceAutoStopMs = Math.max(400, Number(opts.silenceAutoStopMs ?? MICROLOOP_DEFAULTS.silenceAutoStopMs));
  const maxBins = Math.max(12, Number(opts.envelopeBins ?? MICROLOOP_DEFAULTS.envelopeBins));

  let noiseFloor = minThreshold * 0.5;
  let speaking = false;
  let speechMs = 0;
  let trailingSilenceMs = 0;
  let frames = 0;
  let voicedFrames = 0;
  let rmsSum = 0;
  let peakRms = 0;
  const envelope = [];

  return {
    push(samplesOrRms, frameMs = 50) {
      const dt = clampNumber(Number(frameMs), 10, 500);
      const rms = typeof samplesOrRms === 'number'
        ? clampNumber(samplesOrRms, 0, 1)
        : clampNumber(computeFrameRms(samplesOrRms), 0, 1);

      frames += 1;
      rmsSum += rms;
      if (rms > peakRms) peakRms = rms;

      const onsetTh = Math.max(minThreshold, noiseFloor * onsetMult);
      const offsetTh = Math.max(minThreshold * 0.7, noiseFloor * offsetMult);

      if (!speaking) {
        if (rms >= onsetTh) {
          speaking = true;
          speechMs += dt;
          trailingSilenceMs = 0;
          voicedFrames += 1;
        } else {
          // Adapt noise floor smoothly during quiet frames
          noiseFloor = noiseFloor * 0.92 + rms * 0.08;
        }
      } else if (rms >= offsetTh) {
        speechMs += dt;
        trailingSilenceMs = 0;
        voicedFrames += 1;
      } else {
        trailingSilenceMs += dt;
        noiseFloor = noiseFloor * 0.96 + rms * 0.04;
      }

      const norm = clampNumber(rms / Math.max(0.08, peakRms), 0.04, 1);
      envelope.push(Math.round(norm * 1000) / 1000);
      if (envelope.length > maxBins) envelope.shift();

      const shouldAutoEchoStop = speaking && speechMs >= minSpeechMs && trailingSilenceMs >= silenceAutoStopMs;
      return {
        rms: Math.round(rms * 10000) / 10000,
        db: rmsToDb(rms),
        noiseFloor: Math.round(noiseFloor * 10000) / 10000,
        speaking,
        shouldAutoEchoStop,
        voicedRatioPct: frames > 0 ? Math.round((voicedFrames / frames) * 100) : 0
      };
    },
    getSummary() {
      const avgRms = frames > 0 ? rmsSum / frames : 0;
      return {
        frames,
        voicedFrames,
        voicedRatioPct: frames > 0 ? Math.round((voicedFrames / frames) * 100) : 0,
        noiseFloor: Math.round(noiseFloor * 10000) / 10000,
        peakRms: Math.round(peakRms * 10000) / 10000,
        avgRmsDb: frames > 0 ? rmsToDb(avgRms) : -60,
        envelope: envelope.slice()
      };
    }
  };
}

/**
 * Draws a compact DPR-scaled rolling RMS stress/weak-form energy bar contour
 * onto a Canvas element inside Stage 5 .listening-speaking-studio.
 */
export function renderProsodyContourToCanvas(canvas, envelope = [], { isNight = false } = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return false;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const w = Number(canvas.width) || 260;
  const h = Number(canvas.height) || 36;
  ctx.clearRect(0, 0, w, h);

  const bins = Array.isArray(envelope) && envelope.length ? envelope : [0.15, 0.25, 0.6, 0.35, 0.8, 0.25, 0.5, 0.2];
  const gap = 2;
  const barW = Math.max(2, (w - gap * (bins.length - 1)) / bins.length);
  const accent = isNight ? '#38bdf8' : '#0284c7';
  const muted = isNight ? 'rgba(148,163,184,0.35)' : 'rgba(100,116,139,0.28)';

  bins.forEach((val, idx) => {
    const v = clampNumber(Number(val), 0.05, 1);
    const barH = Math.max(3, Math.round(v * (h - 6)));
    const x = Math.round(idx * (barW + gap));
    const y = Math.round((h - barH) / 2);
    ctx.fillStyle = v >= 0.45 ? accent : muted;
    ctx.fillRect(x, y, Math.max(2, Math.floor(barW)), barH);
  });
  return true;
}

export function summarizeShadowingMicroLoopEvidence(stats = null) {
  if (!stats || typeof stats !== 'object') return null;
  const microLoopCount = Number(stats.microLoopCount || 0);
  const slowLoops08x = Number(stats.slowLoops08x || 0);
  const totalHoldMs = Number(stats.totalHoldMs || 0);
  const voicedRatioPct = Number.isFinite(Number(stats.voicedRatioPct)) ? Math.round(Number(stats.voicedRatioPct)) : null;
  const avgRmsDb = Number.isFinite(Number(stats.avgRmsDb)) ? Math.round(Number(stats.avgRmsDb) * 10) / 10 : null;
  if (microLoopCount <= 0 && voicedRatioPct === null) return null;
  return {
    version: SHADOWING_MICROLOOP_VERSION,
    microLoopCount,
    slowLoops08x,
    avgHoldMs: microLoopCount > 0 ? Math.round(totalHoldMs / microLoopCount) : 0,
    voicedRatioPct,
    avgRmsDb
  };
}
