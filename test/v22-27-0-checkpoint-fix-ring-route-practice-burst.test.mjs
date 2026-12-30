import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { saveMidStageCheckpoint, loadMidStageCheckpoint } from '../p2-uncapped-debt-engine.mjs';

const ROOT = process.cwd();
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

test('v22.40.0 saveMidStageCheckpoint in Spelling, Transfer, and Practice passes single snapshot object (no broken 2-arg journey bug)', () => {
  assert.ok(!appJs.includes('saveMidStageCheckpoint(j,{'), 'Must never pass dailyJourney as 1st arg and payload as 2nd arg (storage slot)');
  assert.ok(appJs.includes("stage:'spelling',itemIndex:j.spellingIndex||0,completedCount:(j.spellingAttempts||[]).length,totalItems:tasks.length"), 'Spelling Forge Pause & Save must pass valid snapshot payload');
  assert.ok(appJs.includes("stage:'transfer',itemIndex:Number(j.transferIndex)||0,completedCount:(j.transferAttempts||[]).length,totalItems:tasks.length"), 'Transfer Challenge Pause & Save must pass valid snapshot payload');
  assert.ok(appJs.includes("stage:'sentences',itemIndex:Number(s.index)||0,completedCount:(s.completed||[]).length,totalItems:s.queue.length"), 'Listen & Sentences Pause & Save must pass valid snapshot payload');
});

test('v22.40.0 saveMidStageCheckpoint + loadMidStageCheckpoint round-trips cleanly with mock storage', () => {
  const mem = new Map();
  const mockStore = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const res = saveMidStageCheckpoint({ packId: 'pack-2026-12-30', stage: 'spelling', itemIndex: 12, completedCount: 12, totalItems: 40 }, mockStore);
  assert.equal(res.saved, true);
  const loaded = loadMidStageCheckpoint(mockStore);
  assert.equal(loaded.packId, 'pack-2026-12-30');
  assert.equal(loaded.stage, 'spelling');
  assert.equal(loaded.itemIndex, 12);
  assert.equal(loaded.totalItems, 40);
});

test('v22.40.0 Home Review Ring routes to valid due review session instead of dead vocab page, and displays saved checkpoint receipt', () => {
  assert.ok(!appJs.includes("setPage('vocab')"), 'Dead route setPage("vocab") must be removed');
  assert.ok(appJs.includes("if(ringKey==='review'){if(data.dailyPack)startDailyJourney();else startSession('words',{scope:'due'});}"), 'Home Review Ring must start due word review when no daily pack is loaded');
  assert.ok(appJs.includes('yd-home-checkpoint-receipt'), 'Home hero must surface saved mid-stage checkpoint receipt');
});
