import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeLexicalSimilarity,
  areKnownConfusables,
  interleaveQueueAntiInterference,
  findConfusableRescueSibling,
  evaluateSessionFatigue,
  applyFatigueWindDown,
  evaluateHypercorrectionTrap,
  summarizeAdaptivePacingEvidence
} from '../p2-interference-fatigue-engine.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

test('v22.40.0: lexical similarity & known confusable clusters detect high-risk pairs', () => {
  assert.equal(APP_VERSION, '22.40.0');
  assert.equal(areKnownConfusables('parallel', 'benchmark'), true);
  assert.equal(areKnownConfusables('impend', 'impede'), true);
  assert.ok(computeLexicalSimilarity('parallel', 'benchmark') >= 0.78);
  assert.ok(computeLexicalSimilarity('impend', 'impede') >= 0.78);
  assert.ok(computeLexicalSimilarity('adopt', 'adapt') >= 0.78);
  assert.ok(computeLexicalSimilarity('apple', 'quantum') < 0.25);
});

test('v22.40.0: LECTOR anti-interference interleaver separates confusable siblings in queue', () => {
  const items = [
    { id: 'w1', target: 'impend' },
    { id: 'w2', target: 'impede' },
    { id: 'w3', target: 'orchestra' },
    { id: 'w4', target: 'glacier' },
    { id: 'w5', target: 'horizon' }
  ];
  const itemMap = new Map(items.map((x) => [x.id, x]));
  const res = interleaveQueueAntiInterference(
    ['w1', 'w2', 'w3', 'w4', 'w5'],
    { itemMap, recentWindow: 4, lambda: 0.55 }
  );
  assert.equal(res.orderedIds.length, 5);
  assert.equal(new Set(res.orderedIds).size, 5);
  const idx1 = res.orderedIds.indexOf('w1');
  const idx2 = res.orderedIds.indexOf('w2');
  assert.ok(Math.abs(idx1 - idx2) >= 2, `Expected impend and impede to be separated, got ${res.orderedIds.join(',')}`);
  assert.ok(res.reorderedCount >= 1);
});

test('v22.40.0: leech rescue sibling detector fires for at-risk cards and skips stable cards', () => {
  const stable = findConfusableRescueSibling(
    { id: 'w1', target: 'parallel', status: 'K', errorCount: 0 },
    [{ id: 'w2', target: 'benchmark' }],
    { parallel: { lapses: 0, difficulty: 4.5 } }
  );
  assert.equal(stable, null);

  const atRisk = findConfusableRescueSibling(
    { id: 'w1', target: 'parallel', status: 'N', errorCount: 2 },
    [{ id: 'w2', target: 'benchmark' }],
    { parallel: { lapses: 2, difficulty: 8.81 } }
  );
  assert.ok(atRisk);
  assert.equal(atRisk.sibling, 'benchmark');
  assert.match(atRisk.cue, /parallel.*benchmark/i);
});

test('v22.40.0: latency-aware fatigue detector & wind-down trimmer protect focus', () => {
  const steady = evaluateSessionFatigue({
    latenciesMs: [2200, 2600, 2400, 2800],
    outcomes: ['K', 'K', 'V', 'K'],
    baselineMs: 3600,
    remainingCount: 14
  });
  assert.equal(steady.isFatigued, false);

  const fatigued = evaluateSessionFatigue({
    latenciesMs: [5200, 5600, 5100, 6200, 5900],
    outcomes: ['K', 'N', 'N', 'V', 'N'],
    baselineMs: 3600,
    remainingCount: 14
  });
  assert.equal(fatigued.isFatigued, true);
  assert.equal(fatigued.suggestedDr, 0.85);
  assert.equal(fatigued.recommendedCap, 5);

  const itemMap = new Map([
    ['a', { id: 'a', target: 'hard1' }],
    ['b', { id: 'b', target: 'easy1' }],
    ['c', { id: 'c', target: 'hard2' }],
    ['d', { id: 'd', target: 'easy2' }],
    ['e', { id: 'e', target: 'easy3' }],
    ['f', { id: 'f', target: 'easy4' }],
    ['g', { id: 'g', target: 'easy5' }]
  ]);
  const fsrs = {
    hard1: { difficulty: 9.2 },
    hard2: { difficulty: 8.9 },
    easy1: { difficulty: 4.1 },
    easy2: { difficulty: 4.5 },
    easy3: { difficulty: 5.0 },
    easy4: { difficulty: 5.2 },
    easy5: { difficulty: 5.5 }
  };
  const wd = applyFatigueWindDown(['done0', 'a', 'b', 'c', 'd', 'e', 'f', 'g'], 1, itemMap, fsrs, 5);
  assert.equal(wd.nextQueue.length, 6);
  assert.equal(wd.deferredCount, 2);
  assert.ok(!wd.nextQueue.includes('a') && !wd.nextQueue.includes('c'), 'Expected D>=8.0 cards deferred in wind-down');
});

test('v22.40.0: hypercorrection relapse guard damps fast confident misses and logs into Battle Report', () => {
  const trap = evaluateHypercorrectionTrap({
    latencyMs: 1450,
    priorStability: 4.0,
    priorStreak: 2,
    outcome: 'N'
  });
  assert.equal(trap.isTrap, true);
  assert.equal(trap.dampedStability, 3.0);

  const normalMiss = evaluateHypercorrectionTrap({
    latencyMs: 6500,
    priorStability: 0.4,
    priorStreak: 0,
    outcome: 'N'
  });
  assert.equal(normalMiss.isTrap, false);

  const report = buildBattleReport({
    session: { id: 's1', startedAt: '2026-12-28T10:00:00Z', endedAt: '2026-12-28T10:15:00Z', activeMs: 900000, mode: 'words' },
    attempts: [],
    items: [],
    adaptivePacingEvents: {
      interleaveSwaps: 3,
      separatedPairs: [{ a: 'impend', b: 'impede', similarity: 0.78 }],
      fatigueTriggers: 1,
      windDownActivated: true,
      windDownDeferred: 7,
      hypercorrectionTraps: [{ word: 'parallel', latencyMs: 1450, reason: 'fast_confident_relapse' }],
      rescuePairsShown: 2
    }
  });
  assert.equal(report.adaptive_pacing_evidence.interleave_swaps, 3);
  assert.equal(report.adaptive_pacing_evidence.wind_down_activated, true);
  assert.equal(report.adaptive_pacing_evidence.hypercorrection_trap_count, 1);
  const md = battleReportMarkdown(report);
  assert.match(md, /## Adaptive Pacing & Anti-Interference/);
  assert.match(md, /Anti-Interference Swaps: 3/);
  assert.match(md, /Cool-Down Wind-Down: Active \(7 deferred\)/);
});

test('v22.40.0: engine module has 0 CJK and is precached in sw.js', () => {
  const eng = fs.readFileSync(path.resolve('p2-interference-fatigue-engine.mjs'), 'utf8');
  assert.equal(/[\u4e00-\u9fff]/.test(eng), false, 'Engine module must have 0 CJK');
  const sw = fs.readFileSync(path.resolve('sw.js'), 'utf8');
  assert.match(sw, /p2-interference-fatigue-engine\.mjs/);
  assert.match(sw, /english-cultivation-static-v22\.40\.0/);
  const ev = summarizeAdaptivePacingEvidence({});
  assert.equal(ev.interleave_swaps, 0);
});
