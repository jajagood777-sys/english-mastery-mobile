import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import { SYNFORM_CONTRAST_HOOKS, buildStreamAMemoryHook } from '../p2-stream-ab-fusion.mjs';
import { BUILTIN_STREAM_A_CONTRAST_BANK, resolveContrastSurgeryForItem } from '../p2-stream-a-contrast.mjs';

test('v22.59.2: version lock aligned across package.json, core.mjs, app.js, and sw.js', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.equal(pkg.version, '22.59.2');
  assert.equal(APP_VERSION, '22.59.2');
  assert.match(sw, /22\.59\.2/);
});

test('v22.59.2: stageGateRestTimer self-clears when leaving stageSummary to prevent ghost toasts', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(
    app,
    /stageGateRestTimer\s*=\s*setInterval\(\(\)\s*=>\s*\{\s*if\s*\(page\s*!==\s*'stageSummary'\)\s*\{\s*clearInterval\(stageGateRestTimer\);\s*stageGateRestTimer\s*=\s*null;\s*stageGateRestSec\s*=\s*0;\s*return;\s*\}/
  );
});

test('v22.59.2: 2027-01-01 newly due & T0 active-output words wired into SYNFORM_CONTRAST_HOOKS with zero CJK', () => {
  const words = ['clasped', 'thud', 'crept', 'initiative', 'counteract', 'intermittent', 'capacity'];
  for (const w of words) {
    assert.ok(SYNFORM_CONTRAST_HOOKS[w], `Missing SYNFORM_CONTRAST_HOOKS entry for ${w}`);
    const hook = buildStreamAMemoryHook({ target: w });
    assert.equal(hook?.tactic, 'Synform Contrast');
    assert.ok(!/[\u4e00-\u9fff]/.test(hook.text), `Unexpected CJK in hook for ${w}`);
  }
});

test('v22.59.2: BUILTIN_STREAM_A_CONTRAST_BANK resolves V046, R026, T0_INITIATIVE, and T0_COUNTERACT cleanly', () => {
  const codes = new Set(BUILTIN_STREAM_A_CONTRAST_BANK.map((x) => x.atomicCode));
  for (const code of ['V046', 'R026', 'T0_INITIATIVE', 'T0_COUNTERACT']) {
    assert.ok(codes.has(code), `Missing contrast bank entry ${code}`);
  }
  const creptCard = resolveContrastSurgeryForItem({ target: 'crept', track: 'grammar' });
  assert.ok(creptCard && /crept/i.test(creptCard.upgraded));
  const initCard = resolveContrastSurgeryForItem({ target: 'initiative', track: 'collocation' });
  assert.ok(initCard && /take the initiative/i.test(initCard.fixCue));
  const counterCard = resolveContrastSurgeryForItem({ target: 'counteract', track: 'vocab' });
  assert.ok(counterCard && /intermittent/i.test(counterCard.upgraded));
});
