/**
 * P1 Batch 1 Mobile Ergonomics & Flashcard Module (v20.8.8)
 * Pure-additive root ES module covering:
 * - #004: Screen Wake Lock guard on reading, speech, transfer, radio, and active recording
 * - #007: Subtle WebAudio chime + navigator.vibrate haptic feedback (correct / wrong / record)
 * - #008: 3-Tier Font Scale (normal / large / xlarge) via root CSS variable & data attribute
 * - #016: Interactive "Wrong Sentence vs Upgraded Sentence" flip flashcard inside Dual-Channel Bridge
 */

export const WAKE_LOCK_PAGES = new Set(['reading', 'speech', 'transfer', 'transferPractice', 'complexLab']);

export const FONT_SCALES = Object.freeze([
  { id: 'normal', label: 'Default', scale: 1 },
  { id: 'large', label: 'Large', scale: 1.12 },
  { id: 'xlarge', label: 'XL', scale: 1.24 }
]);

const FONT_SCALE_MAP = new Map(FONT_SCALES.map(f => [f.id, f]));

/**
 * #004: Determine whether Screen Wake Lock should be active.
 */
export function shouldHoldWakeLock({ page = '', radioOpen = false, recordingActive = false } = {}) {
  return Boolean(WAKE_LOCK_PAGES.has(page) || radioOpen || recordingActive);
}

let wakeLockSentinel = null;
let wakeLockDesired = false;
let wakeLockVisBound = false;

async function requestWakeLockNow() {
  if (typeof navigator === 'undefined' || !navigator.wakeLock?.request) return false;
  if (typeof document !== 'undefined' && document.hidden) return false;
  if (wakeLockSentinel && !wakeLockSentinel.released) return true;
  try {
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockSentinel.addEventListener?.('release', () => {
      wakeLockSentinel = null;
    });
    return true;
  } catch {
    return false;
  }
}

async function releaseWakeLockNow() {
  if (!wakeLockSentinel) return;
  const s = wakeLockSentinel;
  wakeLockSentinel = null;
  try { await s.release(); } catch {}
}

/**
 * #004: Sync Screen Wake Lock state on render / recording changes.
 */
export function syncScreenWakeLock({ page = '', radioOpen = false, recordingActive = false } = {}) {
  wakeLockDesired = shouldHoldWakeLock({ page, radioOpen, recordingActive });
  if (typeof document !== 'undefined' && !wakeLockVisBound) {
    wakeLockVisBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && wakeLockDesired) requestWakeLockNow();
    });
  }
  if (wakeLockDesired) requestWakeLockNow();
  else releaseWakeLockNow();
  return wakeLockDesired;
}

/**
 * #007: Play subtle WebAudio tone + gentle haptic vibration for feedback events.
 */
export function playFeedbackTone(kind, { enabled = true } = {}) {
  if (!enabled) return false;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      if (kind === 'correct') navigator.vibrate(15);
      else if (kind === 'wrong') navigator.vibrate([25, 35, 25]);
      else if (kind === 'record_start') navigator.vibrate(20);
      else if (kind === 'record_stop') navigator.vibrate([12, 20, 12]);
    }
  } catch {}

  if (typeof window === 'undefined') return true;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return true;
  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (kind === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (kind === 'wrong') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(185, now + 0.14);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (kind === 'record_start') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.11);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    setTimeout(() => { try { ctx.close(); } catch {} }, 250);
    return true;
  } catch {
    return false;
  }
}

/**
 * #008: Normalize and apply 3-tier font scale to documentElement.
 */
export function resolveFontScale(scaleId) {
  return FONT_SCALE_MAP.get(scaleId) || FONT_SCALES[0];
}

export function applyFontScale(scaleId) {
  const chosen = resolveFontScale(scaleId);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.fontScale = chosen.id;
    document.documentElement.style.setProperty('--p1-font-scale', String(chosen.scale));
  }
  return chosen;
}

/**
 * #008 + #007: Render compact Reading/Accessibility Ergonomics card for Settings.
 */
export function createErgonomicsSettingsPanel(settings, { onUpdate } = {}) {
  if (typeof document === 'undefined') return null;
  const curScale = resolveFontScale(settings?.fontScale).id;
  const soundOn = settings?.soundFeedback !== false;

  const box = document.createElement('section');
  box.className = 'panel p1-ergonomics-panel';

  const eyebrow = document.createElement('div');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = 'MOBILE ERGONOMICS';
  const title = document.createElement('h2');
  title.textContent = 'Font Scale, Wake Lock & Subtle Audio';
  const desc = document.createElement('p');
  desc.className = 'subtle';
  desc.textContent = 'Keeps your screen awake during reading, speech, and recording; 3 font scales apply live without breaking mobile layout.';

  const scaleRow = document.createElement('div');
  scaleRow.className = 'row wrap';
  const scaleLabel = document.createElement('span');
  scaleLabel.className = 'tiny';
  scaleLabel.textContent = 'Global text size:';
  scaleRow.append(scaleLabel);

  for (const opt of FONT_SCALES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = opt.id === curScale ? 'btn primary small-btn' : 'btn secondary small-btn';
    b.textContent = opt.label;
    b.addEventListener('click', () => {
      applyFontScale(opt.id);
      if (typeof onUpdate === 'function') onUpdate({ fontScale: opt.id });
    });
    scaleRow.append(b);
  }

  const soundRow = document.createElement('div');
  soundRow.className = 'row wrap';
  const soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.className = soundOn ? 'btn secondary small-btn' : 'btn ghost small-btn';
  soundBtn.textContent = soundOn ? '🔔 Sound & Haptics: ON' : '🔕 Sound & Haptics: OFF';
  soundBtn.addEventListener('click', () => {
    const next = !soundOn;
    if (next) playFeedbackTone('correct', { enabled: true });
    if (typeof onUpdate === 'function') onUpdate({ soundFeedback: next });
  });
  soundRow.append(soundBtn);

  box.append(eyebrow, title, desc, scaleRow, soundRow);
  return box;
}

/**
 * #016: Extract "wrong_form -> right_form" contrast flashcards from dualChannelBridge.
 */
export function extractContrastFlashcards(state) {
  const items = Array.isArray(state?.dualChannelBridge?.items) ? state.dualChannelBridge.items : [];
  return items
    .filter(x => x && String(x.wrong_form || '').trim() && String(x.right_form || '').trim())
    .map(x => ({
      id: x.id,
      title: x.title || x.id,
      wrongForm: String(x.wrong_form).trim(),
      rightForm: String(x.right_form).trim(),
      upgradeTarget: String(x.upgrade_target || '').trim(),
      exposures: Math.max(0, Number(x.paper_exposures) || 0)
    }));
}

let contrastCardIdx = 0;

/**
 * #016: Render interactive "Wrong vs Upgraded Sentence" flip flashcard widget.
 */
export function createContrastFlashcardWidget(state, { onSpeak } = {}) {
  if (typeof document === 'undefined') return null;
  const cards = extractContrastFlashcards(state);
  if (!cards.length) return null;

  const box = document.createElement('div');
  box.className = 'p1-contrast-flashcard';

  const renderCard = (revealed = false) => {
    const idx = ((contrastCardIdx % cards.length) + cards.length) % cards.length;
    const card = cards[idx];
    box.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'tiny';
    head.textContent = `⚡ Error → Upgrade Flashcard (${idx + 1}/${cards.length}) · Revise mentally before flipping`;

    const wrongEl = document.createElement('div');
    wrongEl.className = 'p1-contrast-wrong';
    wrongEl.textContent = `❌ ${card.wrongForm}`;

    box.append(head, wrongEl);

    if (revealed) {
      const rightEl = document.createElement('div');
      rightEl.className = 'p1-contrast-right';
      rightEl.textContent = `✅ ${card.rightForm}`;
      box.append(rightEl);
      if (card.upgradeTarget) {
        const upEl = document.createElement('div');
        upEl.className = 'tiny';
        upEl.textContent = `🎯 Upgrade target: ${card.upgradeTarget}`;
        box.append(upEl);
      }
    }

    const row = document.createElement('div');
    row.className = 'row wrap';

    const flipBtn = document.createElement('button');
    flipBtn.type = 'button';
    flipBtn.className = revealed ? 'btn ghost small-btn' : 'btn primary small-btn';
    flipBtn.textContent = revealed ? 'Hide Answer' : 'Reveal Upgraded Sentence';
    flipBtn.addEventListener('click', () => renderCard(!revealed));
    row.append(flipBtn);

    if (revealed && typeof onSpeak === 'function') {
      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'btn secondary small-btn';
      speakBtn.textContent = '▶ Play Upgraded Line';
      speakBtn.addEventListener('click', () => onSpeak(card.rightForm));
      row.append(speakBtn);
    }

    if (cards.length > 1) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn ghost small-btn';
      nextBtn.textContent = 'Next →';
      nextBtn.addEventListener('click', () => {
        contrastCardIdx = (idx + 1) % cards.length;
        renderCard(false);
      });
      row.append(nextBtn);
    }

    box.append(row);
  };

  renderCard(false);
  return box;
}

// ===== v22.6.9 Wave 3 Track 5: 3-Second Ephemeral Undo Capsule =====
export const UNDO_PILL_DURATION_MS = 3000;

/**
 * Deterministic, single-fire 3-second undo controller for accidental thumb taps.
 */
export function createThreeSecondUndoController({
  durationMs = UNDO_PILL_DURATION_MS,
  onUndo = null,
  onExpire = null,
  schedule = setTimeout,
  cancel = clearTimeout,
} = {}) {
  const safeDuration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : UNDO_PILL_DURATION_MS;
  let state = 'active';
  let timerId = null;

  const cleanup = () => {
    if (timerId !== null) {
      try { cancel(timerId); } catch {}
      timerId = null;
    }
  };

  timerId = schedule(() => {
    if (state !== 'active') return;
    state = 'expired';
    timerId = null;
    if (typeof onExpire === 'function') onExpire();
  }, safeDuration);

  return {
    get state() { return state; },
    get durationMs() { return safeDuration; },
    undo() {
      if (state !== 'active') return false;
      state = 'undone';
      cleanup();
      if (typeof onUndo === 'function') onUndo();
      return true;
    },
    dismiss() {
      if (state !== 'active') return false;
      state = 'dismissed';
      cleanup();
      return true;
    },
  };
}

let activeUndoPillCleanup = null;

/**
 * Render an ephemeral pure-English 3-second undo pill anchored in the thumb zone.
 */
export function showThreeSecondUndoPill({
  label = 'Action saved',
  actionLabel = 'Undo',
  onUndo = null,
  durationMs = UNDO_PILL_DURATION_MS,
  container = null,
} = {}) {
  if (typeof document === 'undefined') {
    return createThreeSecondUndoController({ durationMs, onUndo });
  }
  if (typeof activeUndoPillCleanup === 'function') {
    try { activeUndoPillCleanup(); } catch {}
    activeUndoPillCleanup = null;
  }
  const host = container || document.body;
  const pill = document.createElement('div');
  pill.className = 'yd-undo-pill';
  pill.setAttribute('role', 'status');
  pill.setAttribute('aria-live', 'polite');

  const msg = document.createElement('span');
  msg.className = 'yd-undo-pill-label';
  msg.textContent = String(label || 'Action saved');

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'yd-undo-pill-btn';
  btn.textContent = String(actionLabel || 'Undo');

  const removePill = () => {
    if (pill.isConnected) pill.remove();
    if (activeUndoPillCleanup === teardown) activeUndoPillCleanup = null;
  };

  const controller = createThreeSecondUndoController({
    durationMs,
    onUndo: () => {
      removePill();
      if (typeof onUndo === 'function') onUndo();
    },
    onExpire: removePill,
  });

  const teardown = () => {
    controller.dismiss();
    removePill();
  };
  activeUndoPillCleanup = teardown;

  btn.addEventListener('click', () => {
    controller.undo();
  });

  pill.append(msg, btn);
  host.append(pill);
  return controller;
}
