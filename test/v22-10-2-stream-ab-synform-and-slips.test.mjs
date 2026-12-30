import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import { buildStreamAMemoryHook, SYNFORM_CONTRAST_HOOKS, analyzeThreeRedLights } from '../p2-stream-ab-fusion.mjs';
import { runIeltsBand75Preflight } from '../p1-ielts-writing-preflight.mjs';

test('v22.31.0: buildStreamAMemoryHook surfaces curated Synform Contrast hooks for high-risk interference pairs', () => {
  assert.equal(APP_VERSION, '22.31.0');
  assert.ok(Object.keys(SYNFORM_CONTRAST_HOOKS).length >= 25);

  const parallelHook = buildStreamAMemoryHook({ target: 'parallel' });
  assert.equal(parallelHook.tactic, 'Synform Contrast');
  assert.match(parallelHook.text, /benchmark/i);

  const impendHook = buildStreamAMemoryHook({ target: 'impend' });
  assert.equal(impendHook.tactic, 'Synform Contrast');
  assert.match(impendHook.text, /impede/i);

  // Explicit pack memoryHook still takes precedence over built-in synform hook
  const explicitHook = buildStreamAMemoryHook({ target: 'parallel', memoryHook: 'Custom pack hook' });
  assert.equal(explicitHook.tactic, 'Pack Memory Hook');
  assert.equal(explicitHook.text, 'Custom pack hook');
});

test('v22.31.0: Writing Pre-Flight & 3-Red-Light Surgery catch Dec 28 weekly defense real slips', () => {
  const sample = 'On the Christmas Day, it was crazy about how fast things has changed. Every time when I catch a flu, my copacity drops and pronouns is mixed up while everything happened to me feels heavy with so many fat.';
  const res = runIeltsBand75Preflight(sample);
  const ids = new Set(res.issues.map(i => i.ruleId));
  for (const expected of [
    'spell_capacity',
    'colloc_crazy_how_fast',
    'colloc_on_christmas_day',
    'grammar_every_time_when',
    'colloc_catch_the_flu',
    'grammar_so_many_fat',
    'grammar_plural_sva_things',
    'grammar_plural_sva_pronouns',
    'grammar_missing_that_everything',
  ]) {
    assert.ok(ids.has(expected), `Expected preflight to catch ${expected}`);
  }

  const lights = analyzeThreeRedLights(sample);
  assert.equal(lights.lights.find(l => l.id === 'slips').ok, false);
  assert.ok(lights.surgeries.some(s => /capacity/i.test(s.fixed)));
});

test('v22.31.0: version parity across package.json, sw.js, core.mjs, and zero CJK in p2-stream-ab-fusion.mjs', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const sab = fs.readFileSync(new URL('../p2-stream-ab-fusion.mjs', import.meta.url), 'utf8');
  assert.equal(pkg.version, '22.31.0');
  assert.ok(sw.includes('english-cultivation-static-v22.31.0'));
  assert.equal(/[\u4e00-\u9fff]/.test(sab), false, 'p2-stream-ab-fusion.mjs must remain pure English');
});
