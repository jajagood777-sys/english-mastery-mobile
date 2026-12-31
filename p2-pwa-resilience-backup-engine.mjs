/**
 * YanDao v22.43.0 — Native Gzip + SHA-256 Backup Envelope,
 * Proactive Storage Quota Pressure Gauge, Multi-Tab Web Locks /
 * BFCache-Safe BroadcastChannel Revision Guard & Safe-Mode Recovery Engine
 *
 * Pure ESM, zero external dependencies, 0 CJK, CSP-safe (no inline scripts).
 * Grounded in 2025-2026 MDN Baseline / W3C Web Platform APIs:
 *   - CompressionStream('gzip') / DecompressionStream('gzip') + RFC 1952 magic-byte sniffing (0x1f 0x8b)
 *   - SubtleCrypto.digest('SHA-256') with portable manual hex conversion
 *   - navigator.storage.estimate() proactive quota-pressure tiering
 *   - navigator.locks exclusive write serialization + BroadcastChannel revision guard
 *     with BFCache-safe pagehide close() and pageshow(event.persisted) resync
 *   - ?safemode=1 & sessionStorage crash-loop recovery helper (SW unregister + CacheStorage wipe)
 */

export const PWA_RESILIENCE_VERSION = '22.43.0';
export const SAFE_MODE_COUNTER_KEY = 'yandao_boot_crash_count_v1';

export function isGzipMagicBytes(input) {
  const bytes = input instanceof Uint8Array
    ? input
    : (input instanceof ArrayBuffer ? new Uint8Array(input) : null);
  return Boolean(bytes && bytes.byteLength >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b);
}

export function bytesToHex(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  let out = '';
  for (let i = 0; i < arr.length; i += 1) {
    out += arr[i].toString(16).padStart(2, '0');
  }
  return out;
}

export async function computeSha256Hex(input, cryptoObj = null) {
  const c = cryptoObj || (typeof globalThis !== 'undefined' ? globalThis.crypto : null);
  if (!c?.subtle?.digest) return '';
  const bytes = typeof input === 'string'
    ? new TextEncoder().encode(input)
    : (input instanceof Uint8Array ? new Uint8Array(input) : new Uint8Array(input || 0));
  try {
    const digest = await c.subtle.digest('SHA-256', bytes);
    return bytesToHex(new Uint8Array(digest));
  } catch {
    return '';
  }
}

async function readStreamToUint8Array(readable) {
  const resp = new Response(readable);
  const ab = await resp.arrayBuffer();
  return new Uint8Array(ab);
}

/**
 * Compresses a UTF-8 JSON string to a Gzip Blob via native CompressionStream('gzip')
 * and returns compression stats + SHA-256 of the uncompressed payload.
 */
export async function compressJsonToGzipBlob(jsonText, opts = {}) {
  const rawStr = String(jsonText || '');
  const rawBytes = new TextEncoder().encode(rawStr);
  const sha256 = await computeSha256Hex(rawBytes, opts.cryptoObj);
  const CS = opts.CompressionStreamCtor || (typeof CompressionStream !== 'undefined' ? CompressionStream : null);
  if (!CS) {
    return {
      gzipped: false,
      blob: new Blob([rawBytes], { type: 'application/json;charset=utf-8' }),
      bytes: rawBytes,
      rawBytes: rawBytes.byteLength,
      compressedBytes: rawBytes.byteLength,
      ratioPct: 0,
      sha256
    };
  }
  const stream = new Blob([rawBytes]).stream().pipeThrough(new CS('gzip'));
  const gzBytes = await readStreamToUint8Array(stream);
  const ratioPct = rawBytes.byteLength > 0
    ? Math.max(0, Math.round((1 - gzBytes.byteLength / rawBytes.byteLength) * 100))
    : 0;
  return {
    gzipped: true,
    blob: new Blob([gzBytes], { type: 'application/gzip' }),
    bytes: gzBytes,
    rawBytes: rawBytes.byteLength,
    compressedBytes: gzBytes.byteLength,
    ratioPct,
    sha256
  };
}

/**
 * Automatically sniffs RFC 1952 gzip magic bytes (0x1f 0x8b):
 * - If gzipped, decompresses via DecompressionStream('gzip').
 * - Otherwise, decodes directly as UTF-8 plain JSON (legacy fallback).
 */
export async function decodeBackupFileBytes(input, opts = {}) {
  const bytes = input instanceof Uint8Array
    ? input
    : (input instanceof ArrayBuffer ? new Uint8Array(input) : new TextEncoder().encode(String(input || '')));
  if (isGzipMagicBytes(bytes)) {
    const DS = opts.DecompressionStreamCtor || (typeof DecompressionStream !== 'undefined' ? DecompressionStream : null);
    if (!DS) {
      throw new Error('This browser does not support native Gzip decompression. Please import an uncompressed .json backup.');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DS('gzip'));
    const plainBytes = await readStreamToUint8Array(stream);
    const text = new TextDecoder('utf-8').decode(plainBytes);
    const sha256 = await computeSha256Hex(plainBytes, opts.cryptoObj);
    return { text, format: 'gzip', rawBytes: plainBytes.byteLength, sha256 };
  }
  const text = new TextDecoder('utf-8').decode(bytes);
  const sha256 = await computeSha256Hex(bytes, opts.cryptoObj);
  return { text, format: 'json', rawBytes: bytes.byteLength, sha256 };
}

export function evaluateStorageQuotaPressure({ usage = 0, quota = 0 } = {}) {
  const u = Math.max(0, Number(usage) || 0);
  const q = Math.max(0, Number(quota) || 0);
  if (q <= 0) {
    return { usageBytes: u, quotaBytes: 0, pct: 0, tier: 'unknown', label: 'Storage estimate unavailable' };
  }
  const pct = Math.min(100, Math.max(0, Math.round((u / q) * 1000) / 10));
  const tier = pct >= 85 ? 'critical' : (pct >= 70 ? 'warn' : 'healthy');
  const mbUsed = (u / (1024 * 1024)).toFixed(1);
  const mbQuota = (q / (1024 * 1024)).toFixed(0);
  const label = tier === 'critical'
    ? `Storage high (${pct}% · ${mbUsed}/${mbQuota} MB) — prune audio cache`
    : (tier === 'warn'
      ? `Storage moderate (${pct}% · ${mbUsed}/${mbQuota} MB)`
      : `Storage healthy (${pct}% · ${mbUsed}/${mbQuota} MB)`);
  return { usageBytes: u, quotaBytes: q, pct, tier, label };
}

export function evaluateSafeModeBoot({ search = '', storage = null, maxCrashLoops = 2 } = {}) {
  const explicit = /(?:^|[?&])safemode=1(?:&|$)/i.test(String(search || ''));
  let crashCount = 0;
  try {
    if (storage && typeof storage.getItem === 'function') {
      crashCount = Math.max(0, Number(storage.getItem(SAFE_MODE_COUNTER_KEY)) || 0);
      const next = crashCount + 1;
      if (typeof storage.setItem === 'function') storage.setItem(SAFE_MODE_COUNTER_KEY, String(next));
      crashCount = next;
    }
  } catch {
    crashCount = 0;
  }
  const triggered = explicit || crashCount >= Math.max(2, Number(maxCrashLoops) || 2);
  return {
    triggered,
    reason: explicit ? 'query_param' : (triggered ? 'crash_loop' : 'normal'),
    crashCount
  };
}

export function markSafeModeBootHealthy(storage = null) {
  try {
    if (storage && typeof storage.removeItem === 'function') {
      storage.removeItem(SAFE_MODE_COUNTER_KEY);
      return true;
    }
  } catch {
    // Ignore storage restriction
  }
  return false;
}

export async function executeSafeModeCacheReset({
  nav = typeof navigator !== 'undefined' ? navigator : null,
  cachesObj = typeof caches !== 'undefined' ? caches : null,
  cachePrefix = 'english-cultivation-static-',
  includeAudioCache = false
} = {}) {
  let unregistered = 0;
  let deletedCaches = 0;
  try {
    if (nav?.serviceWorker?.getRegistrations) {
      const regs = await nav.serviceWorker.getRegistrations();
      for (const r of regs) {
        if (await r.unregister()) unregistered += 1;
      }
    }
  } catch {}
  try {
    if (cachesObj?.keys && cachesObj?.delete) {
      const keys = await cachesObj.keys();
      for (const key of keys) {
        const k = String(key);
        const matchStatic = !cachePrefix || k.startsWith(cachePrefix);
        const matchAudio = includeAudioCache && k.startsWith('english-cultivation-audio-');
        if (matchStatic || matchAudio) {
          if (await cachesObj.delete(key)) deletedCaches += 1;
        }
      }
    }
  } catch {}
  return { unregistered, deletedCaches };
}

/**
 * Multi-tab exclusive write lock (navigator.locks) + BroadcastChannel revision guard
 * with strict BFCache hygiene (closes channel on pagehide; reopens & resyncs on pageshow).
 */
export function createMultiTabSyncGuard({
  channelName = 'yandao_state_sync_v1',
  lockName = 'yandao_state_write_v1',
  getRev = () => 0,
  onRemoteUpdate = () => {},
  nav = typeof navigator !== 'undefined' ? navigator : null,
  BroadcastChannelCtor = typeof BroadcastChannel !== 'undefined' ? BroadcastChannel : null
} = {}) {
  let channel = null;

  const openChannel = () => {
    if (!BroadcastChannelCtor || channel) return;
    try {
      channel = new BroadcastChannelCtor(channelName);
      channel.onmessage = (ev) => {
        const msg = ev?.data;
        if (!msg || typeof msg.rev !== 'number') return;
        const localRev = Number(getRev()) || 0;
        if (msg.rev > localRev) {
          try { onRemoteUpdate(msg); } catch {}
        }
      };
    } catch {
      channel = null;
    }
  };

  const closeChannel = () => {
    if (!channel) return;
    try { channel.close(); } catch {}
    channel = null;
  };

  const withWriteLock = async (fn) => {
    if (nav?.locks?.request) {
      return nav.locks.request(lockName, { mode: 'exclusive' }, () => fn());
    }
    return fn();
  };

  const broadcastCommit = (rev) => {
    if (!channel) openChannel();
    try {
      channel?.postMessage({ rev: Number(rev) || 0, at: Date.now() });
      return true;
    } catch {
      return false;
    }
  };

  const handlePageHide = () => closeChannel();
  const handlePageShow = (ev) => {
    openChannel();
    if (ev?.persisted) {
      try { onRemoteUpdate({ rev: (Number(getRev()) || 0) + 1, bfcacheRestore: true }); } catch {}
    }
  };

  openChannel();
  return {
    withWriteLock,
    broadcastCommit,
    handlePageHide,
    handlePageShow,
    close: closeChannel
  };
}

export function summarizePwaResilienceEvidence(stats = null) {
  if (!stats || typeof stats !== 'object') return null;
  const gzipExports = Number(stats.gzipExports || 0);
  const gzipImports = Number(stats.gzipImports || 0);
  const legacyJsonImports = Number(stats.legacyJsonImports || 0);
  const multiTabResyncs = Number(stats.multiTabResyncs || 0);
  const quotaPct = Number.isFinite(Number(stats.quotaPct)) ? Number(stats.quotaPct) : null;
  if (gzipExports <= 0 && gzipImports <= 0 && legacyJsonImports <= 0 && multiTabResyncs <= 0 && quotaPct === null) {
    return null;
  }
  return {
    version: PWA_RESILIENCE_VERSION,
    gzipExports,
    gzipImports,
    legacyJsonImports,
    multiTabResyncs,
    quotaPct
  };
}
