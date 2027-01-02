(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const GUARD_KEY = 'yandao_boot_recovery_v20_8_1';
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      if (document.readyState !== 'complete') return;
      const appEl = document.getElementById('app');
      if (!appEl || appEl.children.length > 0) return;
      try {
        if (sessionStorage.getItem(GUARD_KEY) === '1') return;
        sessionStorage.setItem(GUARD_KEY, '1');
      } catch {}
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.filter(k => k.startsWith('english-cultivation-static-')).map(k => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
      } catch {}
      try { window.location.reload(); } catch {}
    }, 6000);
  });
})();
