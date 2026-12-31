import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION, VERSION, previewBackupImportDiff } from '../core.mjs';
import { runIeltsBand75Preflight } from '../p1-ielts-writing-preflight.mjs';

test('v22.48.0: Writing Pre-Flight catches 2026-12-22/23 Stream B & R193 audio real slips', () => {
  const sample = 'In my perspective, most of people walk towards to parks to rewind from stress. A stubborn belif grew up a habit after the condense, which impeded the yield not to harvest.';
  const res = runIeltsBand75Preflight(sample);
  const ids = new Set(res.issues.map(i => i.ruleId));
  assert.equal(res.passed, false);
  for (const expected of [
    'spell_belief',
    'colloc_unwind_from',
    'colloc_from_my_perspective',
    'grammar_most_people',
    'grammar_toward_no_to',
    'colloc_develop_habit',
    'grammar_condense_verb',
    'grammar_impede_double_neg',
  ]) {
    assert.ok(ids.has(expected), `Missing rule hit: ${expected}`);
  }
  const clean = runIeltsBand75Preflight('From my perspective, most people walk toward parks to unwind from stress. A clear routine developed a habit once clouds condensed, which impeded water flow.');
  assert.equal(clean.passed, true);
});

test('v22.48.0: previewBackupImportDiff accurately computes dry-run delta before merge', () => {
  const current = {
    version: VERSION,
    items: [{ id: 'w1', kind: 'word', text: 'ascertain', group: 'Core' }],
    attempts: [{ id: 'a1' }],
    readings: [{ id: 'r1' }],
    reports: [{ id: 'rep1' }],
  };
  const incoming = {
    version: VERSION,
    items: [
      { id: 'w1', kind: 'word', text: 'ascertain', group: 'Core' },
      { id: 'w2', kind: 'word', text: 'benchmark', group: 'Core' },
    ],
    attempts: [{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }],
    readings: [{ id: 'r1' }, { id: 'r2' }],
    reports: [{ id: 'rep1' }],
  };
  const diff = previewBackupImportDiff(current, incoming);
  assert.equal(diff.newCards, 1);
  assert.equal(diff.duplicateCards, 1);
  assert.equal(diff.newAttempts, 2);
  assert.equal(diff.newReadings, 1);
  assert.equal(diff.newReports, 0);
  assert.match(diff.summaryText, /\+1 new cards \(1 duplicates\), \+2 attempts, \+1 readings, \+0 reports/);
});

test('v22.48.0: version parity and dry-run preview wiring in app.js', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(APP_VERSION, '22.48.0');
  assert.equal(pkg.version, '22.48.0');
  assert.ok(sw.includes('english-cultivation-static-v22.48.0'));
  assert.ok(app.includes('previewBackupImportDiff(data,restored)'));
});
