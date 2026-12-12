import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  shouldAutoPauseAtSegmentEnd,
  computeSpellingCharDiff,
} from '../p1-oss-immersion-upgrades.mjs';
import { isDialogueDiscoveryTask } from '../p1-wakeup-dialogue-stage.mjs';
import { APP_VERSION } from '../core.mjs';

test('v20.8.54 expands dialogue discovery to both T2 wakeup words and T0 stubborn leeches', () => {
  assert.equal(APP_VERSION, '20.8.54');
  assert.equal(isDialogueDiscoveryTask({ priorityTier: 'T2_HISTORICAL_WAKEUP', target: 'leverage' }), true);
  assert.equal(isDialogueDiscoveryTask({ priorityTier: 'T0_LEECH_RESCUE', target: 'intensity' }), true);
  assert.equal(isDialogueDiscoveryTask({ priorityTier: 'T1_ACTIVE_CONSOLIDATE', lapses: 2, target: 'scarce' }), true);
  assert.equal(isDialogueDiscoveryTask({ priorityTier: 'T1_ACTIVE_CONSOLIDATE', lapses: 0, target: 'apple' }), false);
});

test('v20.8.54 asbplayer-style Auto-Pause triggers once per subtitle segment end', () => {
  const segs = [
    { startSec: 0, endSec: 4.0, text: 'First line.' },
    { startSec: 4.1, endSec: 8.5, text: 'Second line.' },
  ];
  const paused = new Set();
  const r1 = shouldAutoPauseAtSegmentEnd(segs, 3.5, 4.0, { enabled: true, pausedIndices: paused });
  assert.equal(r1.shouldPause, true);
  assert.equal(r1.segmentIndex, 0);
  paused.add(0);
  const r2 = shouldAutoPauseAtSegmentEnd(segs, 3.9, 4.05, { enabled: true, pausedIndices: paused });
  assert.equal(r2.shouldPause, false);
  const rOff = shouldAutoPauseAtSegmentEnd(segs, 8.0, 8.5, { enabled: false, pausedIndices: paused });
  assert.equal(rOff.shouldPause, false);
});

test('v20.8.54 QWERTY-style character-level spelling diff computes exact accuracy and error slots', () => {
  const diff = computeSpellingCharDiff('scarse', 'scarce');
  assert.equal(diff.exactMatch, false);
  assert.equal(diff.accuracyPct, 83);
  assert.equal(diff.cells[4].ok, false);
  assert.equal(diff.cells[4].expected, 'c');

  const okDiff = computeSpellingCharDiff('scarce', 'scarce');
  assert.equal(okDiff.exactMatch, true);
  assert.equal(okDiff.accuracyPct, 100);
});

test('v20.8.54 app.js wires T0/T2 dialogue discovery, radio Auto-Pause, and subtitle word-status coloring', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes("from './p1-oss-immersion-upgrades.mjs'"));
  assert.ok(appSrc.includes('isDialogueDiscoveryTask'));
  assert.ok(appSrc.includes('radioAutoPauseEachLine'));
  assert.ok(appSrc.includes('appendStatusAnnotatedSubtitle'));
});
