import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  toggleStreamAQueueItem,
  getStreamAQueue,
  isInStreamAQueue,
  resetStreamAQueueForNewPack,
  clearStreamAQueue
} from '../p0-dual-channel-bridge.mjs';

test('v22.40.0: importing a new pack clears stale Stream A queue from previous pack', () => {
  const state = { dailyPack: { packId: 'pack-2026-12-11' }, streamAQueue: [] };
  toggleStreamAQueueItem(state, { id: 'w1', term: 'amplify', kind: 'word' });
  assert.equal(isInStreamAQueue(state, 'amplify'), true);
  assert.equal(state.streamAQueue[0].packId, 'pack-2026-12-11');

  const same = resetStreamAQueueForNewPack(state, 'pack-2026-12-11', 'pack-2026-12-11');
  assert.equal(same.cleared, false);
  assert.equal(getStreamAQueue(state).length, 1);

  const next = resetStreamAQueueForNewPack(state, 'pack-2026-12-12', 'pack-2026-12-11');
  assert.equal(next.cleared, true);
  assert.equal(next.clearedCount, 1);
  assert.equal(getStreamAQueue(state).length, 0);
  assert.equal(isInStreamAQueue(state, 'amplify'), false);
  assert.equal(state.streamAQueuePackId, 'pack-2026-12-12');
});

test('v22.40.0: legacy unscoped Stream A items are also cleared on new pack import & wired in app.js', () => {
  const state = { streamAQueue: [{ id: 'old-1', term: 'steady', kind: 'word' }] };
  const res = resetStreamAQueueForNewPack(state, 'pack-2026-12-12', '');
  assert.equal(res.cleared, true);
  assert.equal(res.clearedCount, 1);
  assert.equal(clearStreamAQueue(state), 0);

  const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appSrc, /resetStreamAQueueForNewPack/);
  assert.match(appSrc, /onClear:/);
  const ergoSrc = readFileSync(new URL('../p1-listening-progress-ergo.mjs', import.meta.url), 'utf8');
  assert.match(ergoSrc, /Clear All/);
});
