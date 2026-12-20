/**
 * YanDao v20.8.32 — Music-App Pocket Radio & iOS Lock-Screen Single-Track Silent Hold Engine
 *
 * Open-source engineering basis:
 * - Single-Track Silent Hold state machine adapted from ajaxsys/pwa-audio-player (MIT, 2026):
 *   keeps the SAME <audio> element alive with a 2s memory-generated silent PCM WAV during
 *   lockscreen/AirPods pauses and async IndexedDB track switches so iOS CoreAudio never evicts
 *   the hardware decoder slot or drops background playback between tracks.
 * - Music-App Now Playing UI inspired by Noctra / Spotify / Apple Music mobile players:
 *   spinning vinyl cover art, tap-to-flip Cover/Lyrics mode, 64px centerpiece Play/Pause button,
 *   5-button classic transport row, and rich MediaSession artwork + position state.
 */

let _cachedSilentWavUri = '';

/**
 * Generate a valid 2-second 8kHz 16-bit mono silent PCM WAV as a data: URI (sync, zero network).
 */
export function createSilentHoldWavDataUri(durationSec = 2, sampleRate = 8000) {
  if (_cachedSilentWavUri && durationSec === 2 && sampleRate === 8000) {
    return _cachedSilentWavUri;
  }
  const numSamples = Math.max(800, Math.round(durationSec * sampleRate));
  const dataBytes = numSamples * 2;
  const totalBytes = 44 + dataBytes;
  const buf = new Uint8Array(totalBytes);
  const view = new DataView(buf.buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) buf[offset + i] = str.charCodeAt(i);
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // AudioFormat = PCM
  view.setUint16(22, 1, true);  // NumChannels = 1
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true);  // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);
  // PCM payload stays all-zeros (pure silence)

  let b64 = '';
  if (typeof Buffer !== 'undefined') {
    b64 = Buffer.from(buf).toString('base64');
  } else if (typeof btoa === 'function') {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < buf.length; i += chunk) {
      bin += String.fromCharCode.apply(null, buf.subarray(i, i + chunk));
    }
    b64 = btoa(bin);
  }
  const uri = `data:audio/wav;base64,${b64}`;
  if (durationSec === 2 && sampleRate === 8000) _cachedSilentWavUri = uri;
  return uri;
}

/**
 * Single-Track Silent Hold Controller (prevents iOS CoreAudio eviction on lockscreen pause & track switch).
 */
export function createSilentHoldController({ hardPauseTimeoutMs = 300000 } = {}) {
  const silentUri = createSilentHoldWavDataUri();
  let mode = 'IDLE'; // 'IDLE' | 'SILENT_HOLD' | 'TRACK_SWITCH_HOLD' | 'HARD_PAUSED'
  let savedTrack = null;
  let savedHandlers = null;
  let hardTimer = null;

  const clearHardTimer = () => {
    if (hardTimer) {
      clearTimeout(hardTimer);
      hardTimer = null;
    }
  };

  return {
    getMode() { return mode; },
    getSavedTrack() { return savedTrack ? { ...savedTrack } : null; },
    isHolding() { return mode === 'SILENT_HOLD' || mode === 'TRACK_SWITCH_HOLD'; },
    getSilentUri() { return silentUri; },

    /**
     * Soft-pause on iOS without surrendering the CoreAudio hardware decoder slot.
     */
    enterSilentHold(audioEl, { trackUrl = '', resumeSec = 0, rate = 1, singleLoop = false, onHardPause = null } = {}) {
      clearHardTimer();
      const effectiveUrl = trackUrl || (audioEl && audioEl.src && !String(audioEl.src).startsWith('data:audio/wav') ? audioEl.src : '');
      const effectiveSec = Number.isFinite(Number(resumeSec)) ? Number(resumeSec) : (Number(audioEl?.currentTime) || 0);
      savedTrack = {
        trackUrl: effectiveUrl,
        resumeSec: Math.max(0, effectiveSec),
        rate: Number(rate) || 1,
        singleLoop: Boolean(singleLoop)
      };
      mode = 'SILENT_HOLD';
      if (audioEl && typeof audioEl === 'object') {
        try {
          audioEl.onended = null;
          audioEl.onerror = null;
          audioEl.muted = false; // Never mute: WebKit strips NowPlaying on muted=true
          audioEl.loop = true;
          audioEl.src = silentUri;
          const p = typeof audioEl.play === 'function' ? audioEl.play() : null;
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {}
      }
      try {
        if (typeof navigator !== 'undefined' && navigator.mediaSession) {
          navigator.mediaSession.playbackState = 'paused';
        }
      } catch {}
      if (hardPauseTimeoutMs > 0) {
        hardTimer = setTimeout(() => {
          if (mode !== 'SILENT_HOLD') return;
          mode = 'HARD_PAUSED';
          try {
            if (audioEl && typeof audioEl.pause === 'function') {
              audioEl.loop = false;
              audioEl.pause();
            }
          } catch {}
          if (typeof onHardPause === 'function') onHardPause();
        }, hardPauseTimeoutMs);
      }
      return savedTrack;
    },

    /**
     * Called SYNCHRONOUSLY inside audio.onended to keep CoreAudio alive during async IndexedDB lookup.
     */
    holdDuringTrackSwitch(audioEl) {
      clearHardTimer();
      mode = 'TRACK_SWITCH_HOLD';
      if (audioEl && typeof audioEl === 'object') {
        try {
          audioEl.onended = null;
          audioEl.muted = false;
          audioEl.loop = true;
          audioEl.src = silentUri;
          const p = typeof audioEl.play === 'function' ? audioEl.play() : null;
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {}
      }
      return true;
    },

    /**
     * Restore original track URL & exact breakpoint timestamp on the SAME <audio> element.
     */
    exitSilentHoldAndResume(audioEl) {
      clearHardTimer();
      const snap = savedTrack;
      mode = 'IDLE';
      savedTrack = null;
      if (!audioEl || !snap || !snap.trackUrl) return { restored: false, snapshot: snap };
      try {
        audioEl.loop = Boolean(snap.singleLoop);
        audioEl.muted = false;
        if (savedHandlers) { audioEl.onended = savedHandlers.onended; audioEl.onerror = savedHandlers.onerror; savedHandlers = null; }
      audioEl.src = snap.trackUrl;
        audioEl.playbackRate = Math.max(0.7, Math.min(1.5, Number(snap.rate) || 1));
        const seekTarget = Math.max(0, Number(snap.resumeSec) || 0);
        const applySeek = () => {
          if (seekTarget > 0.3 && Number.isFinite(audioEl.duration) && seekTarget < audioEl.duration - 0.5) {
            try { audioEl.currentTime = seekTarget; } catch {}
          }
        };
        if (typeof audioEl.addEventListener === 'function') {
          audioEl.addEventListener('loadedmetadata', applySeek, { once: true });
        }
        try { if (seekTarget > 0.3) audioEl.currentTime = seekTarget; } catch {}
        const p = typeof audioEl.play === 'function' ? audioEl.play() : null;
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch {
        return { restored: false, snapshot: snap };
      }
      try {
        if (typeof navigator !== 'undefined' && navigator.mediaSession) {
          navigator.mediaSession.playbackState = 'playing';
        }
      } catch {}
      return { restored: true, snapshot: snap };
    },

    releaseHold() {
      clearHardTimer();
      mode = 'IDLE';
      savedTrack = null;
    }
  };
}

/**
 * Generates an embedded dark-vinyl SVG artwork Data URI for iOS Lock Screen Now Playing card.
 */
export function buildLockscreenArtworkDataUri(label = 'Pocket Radio') {
  const safe = String(label || 'Pocket Radio').replace(/[<>&"']/g, '').slice(0, 12);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs><rect width="512" height="512" rx="96" fill="url(#g)"/><circle cx="256" cy="236" r="144" fill="#020617" stroke="#38bdf8" stroke-width="6"/><circle cx="256" cy="236" r="106" fill="none" stroke="#1e293b" stroke-width="3"/><circle cx="256" cy="236" r="72" fill="none" stroke="#1e293b" stroke-width="3"/><circle cx="256" cy="236" r="46" fill="#0ea5e9"/><circle cx="256" cy="236" r="14" fill="#0f172a"/><text x="256" y="446" text-anchor="middle" fill="#f8fafc" font-family="system-ui,-apple-system,sans-serif" font-size="36" font-weight="700">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Syncs MediaSession metadata + artwork + position state so iOS Lock Screen behaves like Apple Music / Spotify.
 */
export function syncMusicAppMediaSession({ title = 'Pocket Radio', artist = 'YanDao', album = 'Pocket Radio', duration = 0, position = 0, playbackRate = 1, isPlaying = true } = {}) {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      navigator.audioSession.type = 'playback';
    }
  } catch {}
  try {
    if (typeof navigator === 'undefined' || !navigator.mediaSession) return false;
    if (typeof MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: String(title || 'Pocket Radio'),
        artist: String(artist || 'YanDao'),
        album: String(album || 'Pocket Radio'),
        artwork: [
          { src: buildLockscreenArtworkDataUri(album || 'Pocket Radio'), sizes: '512x512', type: 'image/svg+xml' }
        ]
      });
    }
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    if (typeof navigator.mediaSession.setPositionState === 'function' && Number.isFinite(duration) && duration > 0) {
      const safePos = Math.max(0, Math.min(duration, Number(position) || 0));
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: Math.max(0.5, Math.min(2.0, Number(playbackRate) || 1)),
        position: safePos
      });
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Builds the Music-App Now Playing Hero (spinning vinyl cover art + tap-to-flip Cover/Lyrics mode).
 */
export function createMusicAppNowPlayingHero({
  title = 'No Episode Selected',
  subtitle = 'Pocket Radio',
  channelLabel = '',
  indexLabel = '',
  isPlaying = false,
  isSilentHold = false,
  viewMode = 'cover', // 'cover' | 'lyrics'
  hasLyrics = false,
  onToggleView = null
} = {}) {
  if (typeof document === 'undefined') return null;
  const hero = document.createElement('div');
  hero.className = `yd-music-hero${isPlaying ? ' is-playing' : ''}${viewMode === 'playlist' ? ' is-compact' : ''}`;

  if (viewMode === 'cover') {
    const topMeta = document.createElement('div');
    topMeta.className = 'yd-music-hero-top';
    const chBadge = document.createElement('span');
    chBadge.className = 'yd-music-channel-pill';
    chBadge.textContent = [channelLabel, indexLabel].filter(Boolean).join(' · ') || '🎧 Pocket Radio';
    const keepAliveBadge = document.createElement('span');
    keepAliveBadge.className = `yd-music-keepalive-pill${isPlaying || isSilentHold ? ' is-live' : ''}`;
    keepAliveBadge.textContent = isPlaying
      ? '🔒 Lock-Screen Ready'
      : (isSilentHold ? '⏸ Standby' : '● Offline');
    topMeta.append(chBadge, keepAliveBadge);
    hero.append(topMeta);
  }

  if (viewMode === 'cover') {
    const discWrap = document.createElement('button');
    discWrap.type = 'button';
    discWrap.className = 'yd-music-disc-stage';
    discWrap.setAttribute('aria-label', hasLyrics ? 'Tap to switch to synced lyrics view' : 'Album cover');
    const disc = document.createElement('div');
    disc.className = `yd-music-vinyl${isPlaying ? ' is-spinning' : ''}`;
    const core = document.createElement('div');
    core.className = 'yd-music-vinyl-core';
    core.textContent = isPlaying ? '♫' : '🎧';
    disc.append(core);
    discWrap.append(disc);
    if (hasLyrics) {
      const hint = document.createElement('span');
      hint.className = 'yd-music-flip-hint';
      hint.textContent = 'Tap disc for synced lyrics';
      discWrap.append(hint);
    }
    if (hasLyrics && typeof onToggleView === 'function') {
      discWrap.addEventListener('click', () => onToggleView('lyrics'));
    }
    hero.append(discWrap);
  }

  const infoRow = document.createElement('div');
  infoRow.className = 'yd-music-track-info';
  const textCol = document.createElement('div');
  textCol.className = 'yd-music-track-texts';
  const hTitle = document.createElement('h3');
  hTitle.className = 'yd-music-track-title';
  hTitle.textContent = title || 'No Episode Selected';
  const pSub = document.createElement('p');
  pSub.className = 'yd-music-track-sub';
  pSub.textContent = subtitle || 'Local offline audio · Zero data used';
  textCol.append(hTitle, pSub);
  infoRow.append(textCol);

  if (typeof onToggleView === 'function' && (hasLyrics || viewMode === 'playlist')) {
    const flipBtn = document.createElement('button');
    flipBtn.type = 'button';
    flipBtn.className = 'yd-music-mode-pill';
    const showCoverBtn = viewMode === 'lyrics' || viewMode === 'playlist';
    flipBtn.textContent = showCoverBtn ? '💿 Cover' : '📜 Lyrics';
    flipBtn.setAttribute('aria-label', showCoverBtn ? 'Switch to cover art' : 'Switch to synced lyrics');
    flipBtn.addEventListener('click', () => onToggleView(showCoverBtn ? 'cover' : 'lyrics'));
    infoRow.append(flipBtn);
  }
  hero.append(infoRow);
  return hero;
}

/**
 * Classic 5-button Music-App Transport Row (Loop · Prev · 64px Play/Pause · Next · Playlist).
 */
export function createMusicAppTransportBar({
  isPlaying = false,
  isPaused = false,
  loopMode = 'auto_next',
  trackCount = 0,
  onLoopToggle = null,
  onPrev = null,
  onPlayPause = null,
  onNext = null,
  onOpenPlaylist = null
} = {}) {
  if (typeof document === 'undefined') return null;
  const bar = document.createElement('div');
  bar.className = 'yd-music-transport';

  const mkBtn = (text, cls, aria, handler) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.setAttribute('aria-label', aria);
    if (typeof handler === 'function') b.addEventListener('click', handler);
    return b;
  };

  const loopIcon = loopMode === 'single_loop' ? '🔂' : (loopMode === 'shuffle' ? '🔀' : '🔁');
  const loopAria = loopMode === 'single_loop' ? 'Repeat One' : (loopMode === 'shuffle' ? 'Shuffle' : 'Play All');
  const playIcon = isPlaying ? '⏸' : '▶';
  const playAria = isPlaying ? 'Pause' : (isPaused ? 'Resume' : 'Play');

  bar.append(
    mkBtn(loopIcon, 'yd-music-ctrl-btn is-side', `Toggle playback mode: ${loopAria}`, onLoopToggle),
    mkBtn('⏮', 'yd-music-ctrl-btn is-skip', 'Previous track', onPrev),
    mkBtn(playIcon, `yd-music-play-circle${isPlaying ? ' is-playing' : ''}`, playAria, onPlayPause),
    mkBtn('⏭', 'yd-music-ctrl-btn is-skip', 'Next track', onNext),
    mkBtn(trackCount > 0 ? `≡ ${trackCount}` : '≡', 'yd-music-ctrl-btn is-side', 'Open playlist and queue', onOpenPlaylist)
  );
  return bar;
}

// v22.5.3 Pocket Radio 90s Pure Silence Consolidation Tail + Gentle 528Hz Chime (Zero New Controls)
export const CONSOLIDATION_SILENCE_DEFAULT_MS = 90000;
export const CONSOLIDATION_BATCH_SIZE = 12;

export function isConsolidationEligibleTrack(track) {
  if (!track || typeof track !== 'object') return false;
  if (track.isPodcast || track.kind === 'podcast') return false;
  const tag = `${track.tier || ''} ${track.priorityTier || ''} ${track.kind || ''} ${track.category || ''} ${track.batchGroup || ''}`.toLowerCase();
  if (/t0|leech|pron|phonics|vocab|word|mistake|stubborn|core/.test(tag)) return true;
  return Boolean(track.text || (Array.isArray(track.segments) && track.segments.length));
}

export function shouldTriggerSilenceConsolidation(completedCount, { batchSize = CONSOLIDATION_BATCH_SIZE } = {}) {
  const n = Math.floor(Number(completedCount) || 0);
  const b = Math.max(10, Math.min(15, Math.floor(Number(batchSize) || CONSOLIDATION_BATCH_SIZE)));
  return n > 0 && n % b === 0;
}

export function formatConsolidationRemaining(ms) {
  const sec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function createGentleChime528HzWavDataUri({ durationMs = 650, sampleRate = 16000, freqHz = 528, gain = 0.14 } = {}) {
  const numSamples = Math.max(1600, Math.floor((sampleRate * durationMs) / 1000));
  const dataSize = numSamples * 2;
  const buf = new Uint8Array(44 + dataSize);
  const view = new DataView(buf.buffer);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) buf[off + i] = s.charCodeAt(i); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const progress = i / numSamples;
    const attack = Math.min(1, progress / 0.08);
    const decay = Math.pow(Math.max(0, 1 - progress), 1.8);
    const env = attack * decay * gain;
    const sample = Math.sin(2 * Math.PI * freqHz * t) * env;
    view.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(sample * 32767))), true);
  }
  let b64 = '';
  if (typeof Buffer !== 'undefined') {
    b64 = Buffer.from(buf).toString('base64');
  } else {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < buf.length; i += chunk) {
      bin += String.fromCharCode.apply(null, buf.subarray(i, i + chunk));
    }
    b64 = btoa(bin);
  }
  return `data:audio/wav;base64,${b64}`;
}
