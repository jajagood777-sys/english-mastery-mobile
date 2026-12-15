/**
 * YanDao v20.8.27 — Pure-Additive Open-Source Button Design System Helper
 * Grounded in:
 * - WAI-ARIA APG Button Pattern (accessible names on icon-only buttons, aria-pressed on toggles)
 * - shadcn/ui buttonVariants & WCAG 2.5.5 (>=44px primary touch targets, focus-visible, disabled)
 * - Async double-tap guard for iPhone Safari PWA reliability
 */

export const ICON_ARIA_LABEL_MAP = Object.freeze({
  '↑': 'Move up',
  '↓': 'Move down',
  '⟨': 'Previous item',
  '⟩': 'Next item',
  '◀': 'Previous sentence',
  '▶': 'Play or next sentence',
  '⏸': 'Pause playback',
  '🔄': 'Refresh or regenerate',
  '✕': 'Close',
  '×': 'Close or remove',
  'Set A': 'Set A-B loop start',
  'Set B': 'Set A-B loop end',
  'A–B': 'Toggle A-B loop',
  'A-B': 'Toggle A-B loop',
});

export function resolveIconButtonAriaLabel(label = '') {
  const clean = String(label || '').trim();
  if (!clean) return '';
  if (ICON_ARIA_LABEL_MAP[clean]) return ICON_ARIA_LABEL_MAP[clean];
  return '';
}

export function resolveTogglePressedState(label = '') {
  const clean = String(label || '').trim();
  if (/(?:[:：]\s*(?:开|on)|\((?:开|on)\)|：开)$/i.test(clean)) return 'true';
  if (/(?:[:：]\s*(?:关|off)|\((?:关|off)\)|：关)$/i.test(clean)) return 'false';
  return null;
}

export function enhanceButtonA11y(btnEl, label = '') {
  if (!btnEl || typeof btnEl.setAttribute !== 'function') return btnEl;
  const aria = resolveIconButtonAriaLabel(label);
  if (aria && !btnEl.getAttribute?.('aria-label')) {
    btnEl.setAttribute('aria-label', aria);
  }
  const pressed = resolveTogglePressedState(label);
  if (pressed !== null) {
    btnEl.setAttribute('aria-pressed', pressed);
  }
  return btnEl;
}

export function wrapAsyncClickGuard(fn) {
  if (typeof fn !== 'function') return fn;
  let inFlight = false;
  return function guardedClick(...args) {
    if (inFlight) return;
    const res = fn.apply(this, args);
    if (res && typeof res.then === 'function') {
      inFlight = true;
      res.finally(() => { inFlight = false; });
    }
    return res;
  };
}
