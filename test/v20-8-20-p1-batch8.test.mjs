import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  toggleSlowDrillRate,
  computeCompanionCompletion,
  summarizeLoadedPackForLibrary
} from '../p1-immersion-companion-polish.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.48.0 #058: toggleSlowDrillRate toggles cleanly between 0.85x and 1.0x', () => {
  assert.equal(toggleSlowDrillRate(1.0), 0.85);
  assert.equal(toggleSlowDrillRate(0.85), 1.0);
});

test('v22.48.0 #068: computeCompanionCompletion deduplicates doneIds and calculates pct', () => {
  const c = computeCompanionCompletion(['b1', 'b2', 'b1'], 4);
  assert.equal(c.done, 2);
  assert.equal(c.total, 4);
  assert.equal(c.pct, 50);
});

test('v22.48.0 #090: summarizeLoadedPackForLibrary formats active pack counts', () => {
  const info = summarizeLoadedPackForLibrary({
    dailyPack: { title: 'Day 05', vocabularyPractice: [1, 2, 3], readingIds: ['r1', 'r2'], speechIds: ['s1'] },
    packHistory: [{ packId: 'p1' }, { packId: 'p2' }]
  });
  assert.equal(info.vocabCount, 3);
  assert.equal(info.readingCount, 2);
  assert.equal(info.speechCount, 1);
  assert.match(info.summaryText, /3 vocab/);
});

test('v22.48.0 static wiring preserves sw precache and all Batch 8 hooks', () => {
  assert.match(swSrc, /english-cultivation-static-v22\.48\.0/);
  assert.match(swSrc, /\.\/p1-immersion-companion-polish\.mjs/);
  assert.match(appSrc, /createRadioSlowDrillToggle/);
  assert.match(appSrc, /createCompanionProgressBar/);
  assert.match(appSrc, /createLibraryPackStatusCard/);
});
