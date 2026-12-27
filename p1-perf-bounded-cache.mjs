// Wave 3 Track 9: Bounded LRU Shard Cache & Single-Slot Audio Prefetch Guard (v22.10.1)

export const DEFAULT_SHARD_CACHE_MAX = 24;
export const MAX_PREFETCH_AHEAD = 1;

export function createBoundedShardCache(maxEntries = DEFAULT_SHARD_CACHE_MAX) {
  const limit = Math.max(1, Math.floor(Number(maxEntries) || DEFAULT_SHARD_CACHE_MAX));
  const store = new Map();
  let hits = 0;
  let misses = 0;
  let evictions = 0;

  return {
    get(key) {
      if (!store.has(key)) {
        misses += 1;
        return undefined;
      }
      const value = store.get(key);
      store.delete(key);
      store.set(key, value);
      hits += 1;
      return value;
    },
    set(key, value) {
      if (store.has(key)) {
        store.delete(key);
      } else if (store.size >= limit) {
        const oldestKey = store.keys().next().value;
        store.delete(oldestKey);
        evictions += 1;
      }
      store.set(key, value);
      return value;
    },
    has(key) {
      return store.has(key);
    },
    delete(key) {
      return store.delete(key);
    },
    clear() {
      store.clear();
    },
    get size() {
      return store.size;
    },
    stats() {
      return { size: store.size, limit, hits, misses, evictions };
    }
  };
}

export function configureSingleSlotAudioElement(audioEl) {
  if (!audioEl || typeof audioEl !== 'object') return audioEl;
  audioEl.preload = 'none';
  if ('playsInline' in audioEl || typeof audioEl.setAttribute === 'function') {
    try { audioEl.playsInline = true; } catch {}
    try { if (typeof audioEl.setAttribute === 'function') audioEl.setAttribute('playsinline', ''); } catch {}
  }
  if ('preservesPitch' in audioEl) {
    try { audioEl.preservesPitch = true; } catch {}
  }
  return audioEl;
}

export function createControlledOneAheadPrefetcher({ fetcher, maxAhead = MAX_PREFETCH_AHEAD } = {}) {
  const cap = Math.max(1, Math.min(MAX_PREFETCH_AHEAD, Math.floor(Number(maxAhead) || 1)));
  const inFlight = new Map();
  const completed = createBoundedShardCache(16);
  let activeGeneration = 0;

  return {
    async prefetchNext(queue, currentIndex) {
      if (typeof fetcher !== 'function' || !Array.isArray(queue)) return [];
      const gen = activeGeneration;
      const targets = [];
      for (let offset = 1; offset <= cap; offset += 1) {
        const idx = Number(currentIndex) + offset;
        if (idx >= 0 && idx < queue.length && queue[idx] != null) {
          targets.push(queue[idx]);
        }
      }
      const results = [];
      for (const item of targets) {
        const key = typeof item === 'string' ? item : String(item.id || item.key || item.url || '');
        if (!key) continue;
        if (completed.has(key)) {
          results.push(completed.get(key));
          continue;
        }
        if (inFlight.has(key)) {
          results.push(await inFlight.get(key));
          continue;
        }
        const promise = Promise.resolve()
          .then(() => fetcher(item))
          .then((res) => {
            inFlight.delete(key);
            if (gen === activeGeneration && res !== undefined) {
              completed.set(key, res);
            }
            return res;
          })
          .catch((err) => {
            inFlight.delete(key);
            throw err;
          });
        inFlight.set(key, promise);
        results.push(await promise);
      }
      return results;
    },
    reset() {
      activeGeneration += 1;
      inFlight.clear();
      completed.clear();
    },
    stats() {
      return {
        cap,
        generation: activeGeneration,
        inFlightCount: inFlight.size,
        cachedCount: completed.size
      };
    }
  };
}
