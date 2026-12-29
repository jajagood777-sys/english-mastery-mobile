/**
 * YanDao v22.18.0 — Pocket Radio Lock-Screen MediaSession Dual-Mode Mutex,
 * Safe Position Clamping & OfflineAudioContext Commute Voice-Clarity EQ Engine
 *
 * Pure ESM, zero external dependencies, 0 CJK.
 * Grounded in 2025-2026 W3C MediaSession / Web Audio 1.1 & iOS Safari PWA engineering:
 *   - Dual-mode lock-screen mutex ('track' vs 'seek'): explicitly nulls the inactive pair
 *     via setActionHandler(..., null) inside 'playing' so iOS Safari shows the chosen controls.
 *   - Sets navigator.audioSession.type = 'playback' when supported (iOS Safari 16.4+).
 *   - Strict setPositionState clamping to prevent TypeError on NaN/Infinity/position>duration.
 *   - Pure-JS 16-bit RIFF/PCM WAV encoder + OfflineAudioContext 2-stage vocal clarity EQ
 *     (100 Hz highpass rumble cut + 3000 Hz +3.5 dB peaking presence) pre-rendered to a plain
 *     WAV Blob for <audio> playback (survives iOS lock screen & silent switch).
 */

export const POCKET_RADIO_COMMUTE_VERSION = '22.18.0';

export const COMMUTE_EQ_DEFAULTS = Object.freeze({
  highpassHz: 100,
  presenceHz: 3000,
  presenceQ: 1.2,
  presenceGainDb: 3.5
});

export function normalizeLockScreenMode(mode) {
  return mode === 'seek' ? 'seek' : 'track';
}

export function ensurePlaybackAudioSession(nav = typeof navigator !== 'undefined' ? navigator : null) {
  try {
    if (nav && nav.audioSession && typeof nav.audioSession === 'object') {
      nav.audioSession.type = 'playback';
      return true;
    }
  } catch {
    // Unsupported or read-only audioSession
  }
  return false;
}

/**
 * Applies a mutually exclusive lock-screen control mode ('track' vs 'seek')
 * on navigator.mediaSession, explicitly clearing the inactive pair with null.
 */
export function applyLockScreenMediaSessionMutex({
  mode = 'track',
  onPlay = null,
  onPause = null,
  onPrev = null,
  onNext = null,
  onSeekBack = null,
  onSeekForward = null,
  onSeekTo = null,
  nav = typeof navigator !== 'undefined' ? navigator : null
} = {}) {
  const activeMode = normalizeLockScreenMode(mode);
  ensurePlaybackAudioSession(nav);
  const ms = nav?.mediaSession;
  if (!ms || typeof ms.setActionHandler !== 'function') {
    return { applied: false, mode: activeMode };
  }

  const safeSet = (action, handler) => {
    try {
      ms.setActionHandler(action, typeof handler === 'function' ? handler : null);
    } catch {
      // Action unsupported in this browser
    }
  };

  if (typeof onPlay === 'function') safeSet('play', onPlay);
  if (typeof onPause === 'function') safeSet('pause', onPause);
  if (typeof onSeekTo === 'function') safeSet('seekto', onSeekTo);

  if (activeMode === 'track') {
    safeSet('seekbackward', null);
    safeSet('seekforward', null);
    safeSet('previoustrack', onPrev);
    safeSet('nexttrack', onNext);
  } else {
    safeSet('previoustrack', null);
    safeSet('nexttrack', null);
    safeSet('seekbackward', onSeekBack);
    safeSet('seekforward', onSeekForward);
  }

  return { applied: true, mode: activeMode };
}

/**
 * Clamps duration, playbackRate, and position safely before calling
 * MediaSession.setPositionState() so browsers never throw TypeError.
 */
export function clampMediaPositionState({ duration, position, playbackRate = 1.0 } = {}) {
  const dur = Number(duration);
  if (!Number.isFinite(dur) || dur <= 0) return null;
  const rawRate = Number(playbackRate);
  const safeRate = Number.isFinite(rawRate) && rawRate > 0 ? Math.max(0.5, Math.min(2.0, rawRate)) : 1.0;
  const rawPos = Number(position);
  const safePos = Number.isFinite(rawPos) ? Math.max(0, Math.min(dur, rawPos)) : 0;
  return {
    duration: Math.round(dur * 1000) / 1000,
    playbackRate: Math.round(safeRate * 1000) / 1000,
    position: Math.round(safePos * 1000) / 1000
  };
}

export function applySafeMediaPositionState({
  duration,
  position,
  playbackRate = 1.0,
  nav = typeof navigator !== 'undefined' ? navigator : null,
  stats = null
} = {}) {
  const clamped = clampMediaPositionState({ duration, position, playbackRate });
  if (!clamped) return false;
  const ms = nav?.mediaSession;
  if (!ms || typeof ms.setPositionState !== 'function') return false;
  try {
    ms.setPositionState(clamped);
    if (stats && typeof stats === 'object') {
      stats.positionClamps = Number(stats.positionClamps || 0) + 1;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Pure-JS 16-bit mono/stereo RIFF/PCM WAV encoder (44-byte header + Int16LE PCM).
 */
export function encodePcmFloatToWav16(channels, sampleRate = 24000) {
  const chList = Array.isArray(channels)
    ? channels
    : (channels && typeof channels.length === 'number' ? [channels] : []);
  const numChannels = Math.max(1, Math.min(2, chList.length || 1));
  const numFrames = chList[0]?.length || 0;
  const sr = Math.max(8000, Math.min(96000, Math.round(Number(sampleRate) || 24000)));
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);

  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    for (let ch = 0; ch < numChannels; ch += 1) {
      const raw = Number(chList[ch]?.[i] ?? 0);
      const clamped = Number.isFinite(raw) ? Math.max(-1, Math.min(1, raw)) : 0;
      const sample = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
      view.setInt16(offset, sample, true);
      offset += 2;
    }
  }
  return new Uint8Array(buf);
}

/**
 * OfflineAudioContext 2-stage commute vocal-clarity EQ pre-renderer:
 *   100 Hz highpass (cuts transit/wind rumble) -> 3000 Hz +3.5 dB peaking (vocal presence)
 * Encodes to a plain 16-bit WAV Blob so <audio> survives iOS lock screen & silent switch.
 */
export async function renderCommuteClarityWavBlob(arrayBuffer, opts = {}) {
  const OfflineCtx = opts.OfflineAudioContextCtor
    || (typeof OfflineAudioContext !== 'undefined' ? OfflineAudioContext : null)
    || (typeof webkitOfflineAudioContext !== 'undefined' ? webkitOfflineAudioContext : null);
  if (!OfflineCtx || !arrayBuffer || !(arrayBuffer.byteLength > 0)) return null;

  const highpassHz = Number(opts.highpassHz ?? COMMUTE_EQ_DEFAULTS.highpassHz);
  const presenceHz = Number(opts.presenceHz ?? COMMUTE_EQ_DEFAULTS.presenceHz);
  const presenceQ = Number(opts.presenceQ ?? COMMUTE_EQ_DEFAULTS.presenceQ);
  const presenceGainDb = Number(opts.presenceGainDb ?? COMMUTE_EQ_DEFAULTS.presenceGainDb);

  try {
    const probeCtx = new OfflineCtx(1, 1, 24000);
    const decoded = await probeCtx.decodeAudioData(arrayBuffer.slice(0));
    const channels = Math.min(2, Math.max(1, decoded.numberOfChannels || 1));
    const renderCtx = new OfflineCtx(channels, decoded.length, decoded.sampleRate);

    const src = renderCtx.createBufferSource();
    src.buffer = decoded;

    const hp = renderCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = highpassHz;

    const peak = renderCtx.createBiquadFilter();
    peak.type = 'peaking';
    peak.frequency.value = presenceHz;
    peak.Q.value = presenceQ;
    peak.gain.value = presenceGainDb;

    src.connect(hp);
    hp.connect(peak);
    peak.connect(renderCtx.destination);
    src.start(0);

    const rendered = await renderCtx.startRendering();
    const pcmChannels = [];
    for (let ch = 0; ch < rendered.numberOfChannels; ch += 1) {
      pcmChannels.push(rendered.getChannelData(ch));
    }
    const wavBytes = encodePcmFloatToWav16(pcmChannels, rendered.sampleRate);
    if (opts.stats && typeof opts.stats === 'object') {
      opts.stats.commuteEqRenders = Number(opts.stats.commuteEqRenders || 0) + 1;
    }
    return new Blob([wavBytes], { type: 'audio/wav' });
  } catch {
    return null;
  }
}

export function summarizePocketRadioCommuteEvidence(stats = null) {
  if (!stats || typeof stats !== 'object') return null;
  const modeSwitches = Number(stats.modeSwitches || 0);
  const commuteEqRenders = Number(stats.commuteEqRenders || 0);
  const positionClamps = Number(stats.positionClamps || 0);
  const lockScreenMode = normalizeLockScreenMode(stats.lockScreenMode);
  if (modeSwitches <= 0 && commuteEqRenders <= 0 && positionClamps <= 0) return null;
  return {
    version: POCKET_RADIO_COMMUTE_VERSION,
    lockScreenMode,
    commuteEqEnabled: Boolean(stats.commuteEqEnabled),
    modeSwitches,
    commuteEqRenders,
    positionClamps
  };
}
