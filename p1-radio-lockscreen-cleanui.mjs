/**
 * YanDao v20.8.25 — Pure-Additive Root ES Module
 * 1) iOS Lock-Screen Radio Playback Reliability (watchdog yield while playing, dynamic duration watchdog, native hardware loop, pre-warmed next track)
 * 2) Direct MP3 Upload Banner for Motivational Speeches & My Audio
 * 3) Progressive Disclosure Drawer (.yd-more-drawer) for calm, decluttered mobile screens
 */

export function shouldWatchdogYieldToActivePlayback(audioEl) {
  if (!audioEl || typeof audioEl !== 'object') return false;
  if (audioEl.paused || audioEl.ended) return false;
  const ready = Number(audioEl.readyState);
  if (Number.isFinite(ready) && ready < 2) return false;
  const dur = Number(audioEl.duration);
  const cur = Number(audioEl.currentTime) || 0;
  if (!Number.isFinite(dur) || dur <= 0) return true;
  return cur < dur - 1.5;
}

export function computeSafeWatchdogMs(baseMs, durationSec) {
  const base = Math.max(60000, Number(baseMs) || 600000);
  const dur = Number(durationSec);
  if (!Number.isFinite(dur) || dur <= 0) return base;
  return Math.max(base, Math.round((dur + 180) * 1000));
}

export function syncNativeLoopAndAudioSession(audioEl, { singleLoop = false, playbackState = 'playing' } = {}) {
  try {
    if (audioEl && typeof audioEl === 'object') {
      audioEl.loop = Boolean(singleLoop);
    }
  } catch {}
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      navigator.audioSession.type = 'playback';
    }
  } catch {}
  try {
    if (typeof navigator !== 'undefined' && navigator.mediaSession && playbackState) {
      navigator.mediaSession.playbackState = playbackState;
    }
  } catch {}
}

export function createMp3UploadBanner({ onUploadMp3, trackCount = 0, channelLabel = 'Speeches / My Audio' } = {}) {
  if (typeof document === 'undefined') return null;
  const box = document.createElement('div');
  box.className = 'yd-mp3-upload-banner';
  const info = document.createElement('div');
  info.className = 'tiny';
  info.textContent = trackCount > 0
    ? `🎵 ${channelLabel}: ${trackCount} local tracks saved (lock-screen playback & sleep timer ready)`
    : `🎵 Upload MP3 / M4A / audio packs for offline bedtime lock-screen listening (zero cloud dependency)`;
  const uploadBtn = document.createElement('button');
  uploadBtn.type = 'button';
  uploadBtn.className = 'btn primary small-btn';
  uploadBtn.textContent = '🎵 Upload MP3 / Audio Pack';
  if (typeof onUploadMp3 === 'function') {
    uploadBtn.addEventListener('click', () => onUploadMp3());
  }
  box.append(info, uploadBtn);
  return box;
}

export function createCleanMoreDrawer(summaryLabel = '⋯ More Tools & Settings', children = [], { open = false } = {}) {
  if (typeof document === 'undefined') return null;
  const valid = (Array.isArray(children) ? children : []).filter(Boolean);
  if (!valid.length) return null;
  const details = document.createElement('details');
  details.className = 'yd-more-drawer';
  if (open) details.open = true;
  const summary = document.createElement('summary');
  summary.className = 'yd-more-drawer-summary';
  summary.textContent = summaryLabel;
  const body = document.createElement('div');
  body.className = 'yd-more-drawer-body';
  valid.forEach(node => body.append(node));
  details.append(summary, body);
  return details;
}
