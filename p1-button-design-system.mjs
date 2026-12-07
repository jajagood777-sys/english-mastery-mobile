/**
 * YanDao v20.8.27 — Pure-Additive Open-Source Button Design System Helper
 * Grounded in:
 * - WAI-ARIA APG Button Pattern (accessible names on icon-only buttons, aria-pressed on toggles)
 * - shadcn/ui buttonVariants & WCAG 2.5.5 (>=44px primary touch targets, focus-visible, disabled)
 * - Async double-tap guard for iPhone Safari PWA reliability
 */

export const ICON_ARIA_LABEL_MAP = Object.freeze({
  '↑': '上移一项',
  '↓': '下移一项',
  '⟨': '上一项',
  '⟩': '下一项',
  '◀': '上一句',
  '▶': '播放或下一句',
  '⏸': '暂停播放',
  '🔄': '刷新或重新生成',
  '✕': '关闭',
  '×': '关闭或移除',
  '设 A': '设置复读起点 A',
  '设 B': '设置复读终点 B',
  'A–B': '切换 A-B 区间复读',
  'A-B': '切换 A-B 区间复读',
});

export function resolveIconButtonAriaLabel(label = '') {
  const clean = String(label || '').trim();
  if (!clean) return '';
  if (ICON_ARIA_LABEL_MAP[clean]) return ICON_ARIA_LABEL_MAP[clean];
  return '';
}

export function resolveTogglePressedState(label = '') {
  const clean = String(label || '').trim();
  if (/(?:[:：]\s*开|\(开\)|：开)$/.test(clean)) return 'true';
  if (/(?:[:：]\s*关|\(关\)|：关)$/.test(clean)) return 'false';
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
