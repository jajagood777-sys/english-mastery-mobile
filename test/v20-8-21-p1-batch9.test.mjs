import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  summarizeReadingVocabByStatus,
  summarizeReportsArchive
} from '../p1-offline-focus-polish.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v20.8.49 #043: summarizeReadingVocabByStatus tallies N, V, and untested words', () => {
  const s = summarizeReadingVocabByStatus([
    { word: 'pervade', status: 'N' },
    { word: 'mitigate', status: 'V' },
    { word: 'trench', status: 'UNTESTED' },
    { word: 'calm', status: 'K' }
  ]);
  assert.equal(s.total, 4);
  assert.equal(s.nCount, 1);
  assert.equal(s.vCount, 1);
  assert.equal(s.untestedCount, 1);
});

test('v20.8.49 #088: summarizeReportsArchive totals real minutes and rated attempts', () => {
  const s = summarizeReportsArchive([
    { active_seconds: 600, total_rated_attempts: 15 },
    { active_seconds: 1200, total_rated_attempts: 25 }
  ]);
  assert.equal(s.count, 2);
  assert.equal(s.totalMinutes, 30);
  assert.equal(s.totalRated, 40);
});

test('v20.8.49 static wiring preserves sw precache and all Batch 9 hooks', () => {
  assert.match(swSrc, /english-cultivation-static-v20\.8\.49/);
  assert.match(swSrc, /\.\/p1-offline-focus-polish\.mjs/);
  assert.match(appSrc, /createOfflineStatusStrip/);
  assert.match(appSrc, /createReadingVocabQuickBar/);
  assert.match(appSrc, /createReportsMilestoneStrip/);
});
