import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import {
  UNCAPPED_ENGINE_VERSION,
  triageBacklogQueue,
  saveMidStageCheckpoint,
  createUncappedDebtState,
  recordUncappedGradedItem,
  summarizeUncappedDebtEvidence,
} from '../p2-uncapped-debt-engine.mjs';
import {
  BUILTIN_STREAM_A_CONTRAST_BANK,
  buildStreamAContrastRegistry,
  detectLiveDraftContrast,
  resolveContrastSurgeryForItem,
} from '../p2-stream-a-contrast.mjs';

test('v22.43.0 version lock and zero CJK in p2-uncapped-debt-engine.mjs & p2-stream-a-contrast.mjs', () => {
  assert.equal(APP_VERSION, '22.43.0');
  assert.equal(UNCAPPED_ENGINE_VERSION, '22.43.0');
  const udSrc = fs.readFileSync(new URL('../p2-uncapped-debt-engine.mjs', import.meta.url), 'utf8');
  const scSrc = fs.readFileSync(new URL('../p2-stream-a-contrast.mjs', import.meta.url), 'utf8');
  assert.equal(/[\u4e00-\u9fff]/.test(udSrc), false, 'p2-uncapped-debt-engine.mjs must have 0 CJK');
  assert.equal(/[\u4e00-\u9fff]/.test(scSrc), false, 'p2-stream-a-contrast.mjs must have 0 CJK');
});

test('v22.43.0 Red-Team Fix #1: null/empty retrievability never coerces to R=0 or pollutes avgR', () => {
  const items = [
    { id: 'empty_r', retrievability: '', S: 10, elapsedDays: 1 },
    { id: 'null_r', retrievability: null, S: 10, elapsedDays: 1 },
    { id: 'low_r', retrievability: 0.12 },
  ];
  const res = triageBacklogQueue(items, { mode: 'protect' });
  assert.equal(res.items[2].id, 'low_r', 'real low R=0.12 must rank last in protect mode, behind null/empty R items');

  const st = createUncappedDebtState({ totalItems: 10 });
  recordUncappedGradedItem(st, { retrievability: null });
  recordUncappedGradedItem(st, { retrievability: '' });
  recordUncappedGradedItem(st, { retrievability: 0.8 });
  const ev = summarizeUncappedDebtEvidence(st);
  assert.equal(ev.graded_count, 3);
  assert.equal(ev.avg_r_cleared, 0.8, 'null/empty retrievability must not inject fake 0.0 samples');
});

test('v22.43.0 Red-Team Fix #2: saveMidStageCheckpoint handles invalid savedAt without throwing RangeError', () => {
  const mem = new Map();
  const storage = {
    setItem: (k, v) => mem.set(k, v),
    getItem: (k) => mem.get(k) ?? null,
  };
  const out = saveMidStageCheckpoint({
    packId: 'p_20261229',
    stage: 'vocabulary',
    itemIndex: 12,
    completedCount: 12,
    totalItems: 543,
    savedAt: 'not-a-valid-date',
  }, storage);
  assert.equal(out.saved, true);
  assert.match(out.payload.bjtDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(!Number.isNaN(Date.parse(out.payload.savedAtIso)));
});

test('v22.43.0 Contrast & Live Draft Guard sync: Dec 28/29 speaking & writing slips', () => {
  const bankKeys = new Set(BUILTIN_STREAM_A_CONTRAST_BANK.flatMap((c) => c.keys));
  for (const w of ['hull', 'scramble', 'impend', 'benchmark', 'lamb', 'vomit', 'mitigate', 'shovel', 'deduction']) {
    assert.ok(bankKeys.has(w), `Expected contrast bank key: ${w}`);
  }
  const registry = buildStreamAContrastRegistry({});
  const hit = resolveContrastSurgeryForItem({ target: 'impend', word: 'impend' }, { stage: 'vocabulary', registry });
  assert.ok(hit && hit.atomicCode === 'V_STUB_29A');

  const cases = [
    ['It is crazy about how fast time flies.', 'crazy how'],
    ['We met on the Christmas Day.', 'on Christmas Day'],
    ['I smile every time when I hear it.', 'every time'],
    ['She told me everything what happened.', 'everything that happened'],
    ['Many things has changed lately.', 'things have'],
    ['This dish has so many fat.', 'so much fat'],
  ];
  for (const [sample, expectedFix] of cases) {
    const res = detectLiveDraftContrast(sample);
    assert.ok(res && res.upgraded, `Expected live draft match for: ${sample}`);
    assert.ok(res.upgraded.toLowerCase().includes(expectedFix.toLowerCase()), `Expected "${expectedFix}" in "${res.upgraded}"`);
  }
});
