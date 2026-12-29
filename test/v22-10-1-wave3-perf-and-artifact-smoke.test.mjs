import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createBoundedShardCache,
  configureSingleSlotAudioElement,
  createControlledOneAheadPrefetcher
} from '../p1-perf-bounded-cache.mjs';
import { runReleaseArtifactSmoke } from '../scripts/release-artifact-smoke.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

test('v22.22.2 Wave 3 Track 9: bounded LRU shard cache, single-slot preload="none" & controlled 1-ahead prefetcher', async () => {
  const cache = createBoundedShardCache(2);
  cache.set('s1', { count: 1 });
  cache.set('s2', { count: 2 });
  assert.deepEqual(cache.get('s1'), { count: 1 }); // refresh s1
  cache.set('s3', { count: 3 }); // evicts s2
  assert.equal(cache.has('s2'), false);
  assert.equal(cache.has('s1'), true);
  assert.equal(cache.has('s3'), true);
  assert.equal(cache.stats().evictions, 1);

  const mockAudio = { preload: 'auto', playsInline: false, preservesPitch: false, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
  configureSingleSlotAudioElement(mockAudio);
  assert.equal(mockAudio.preload, 'none');
  assert.equal(mockAudio.playsInline, true);
  assert.equal(mockAudio.preservesPitch, true);

  const fetched = [];
  const prefetcher = createControlledOneAheadPrefetcher({
    maxAhead: 5, // must clamp to 1
    fetcher: async (item) => {
      fetched.push(item.id);
      return `audio:${item.id}`;
    }
  });
  assert.equal(prefetcher.stats().cap, 1);
  const queue = [{ id: 't0' }, { id: 't1' }, { id: 't2' }];
  const res1 = await prefetcher.prefetchNext(queue, 0);
  assert.deepEqual(res1, ['audio:t1']);
  assert.deepEqual(fetched, ['t1']);
  // Second call for same index must hit cache without re-fetching
  await prefetcher.prefetchNext(queue, 0);
  assert.deepEqual(fetched, ['t1']);
  prefetcher.reset();
  assert.equal(prefetcher.stats().cachedCount, 0);
});

test('v22.22.2 Wave 3 Track 10: automated release artifact smoke gate passes CSP, Audio SW 206 & Backup round-trip', async () => {
  const result = await runReleaseArtifactSmoke(repoRoot);
  assert.equal(result.passed, true, `Smoke gate failed: ${JSON.stringify(result.failures)}`);
  assert.equal(result.checks.csp, true);
  assert.equal(result.checks.audioSw, true);
  assert.equal(result.checks.backupRoundTrip, true);
});
