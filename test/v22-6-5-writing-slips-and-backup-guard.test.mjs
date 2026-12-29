import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  APP_VERSION,
  VERSION,
  PRE_IMPORT_ROLLBACK_KEY,
  buildBackupIntegrityEnvelope,
  verifyBackupIntegrityEnvelope,
} from '../core.mjs';
import { runIeltsBand75Preflight } from '../p1-ielts-writing-preflight.mjs';

test('v22.27.1: Writing Pre-Flight catches 2026-12-21 Stream B real spelling, grammar, collocation & register traps', () => {
  const sample = 'News spreaded coviniently when romurs grew in the competation. One passager wanted joined a class for lasted recall and good useful things.';
  const res = runIeltsBand75Preflight(sample);
  const ids = new Set(res.issues.map(i => i.ruleId));
  assert.equal(res.passed, false);
  for (const expected of [
    'grammar_spread_irregular',
    'spell_conveniently',
    'spell_rumors',
    'spell_competition',
    'spell_passenger',
    'colloc_lasting_recall',
    'grammar_wanted_to_join',
    'register_good_useful_things',
  ]) {
    assert.ok(ids.has(expected), `Missing rule hit: ${expected}`);
  }
  const clean = runIeltsBand75Preflight('News spread conveniently when rumors grew in the competition. One passenger wanted to join a class for lasting recall and practical learning resources.');
  assert.equal(clean.passed, true);
});

test('v22.27.1: Backup integrity envelope verifies valid backups, accepts legacy backups, and blocks tampered or future-schema backups', () => {
  const state = {
    version: VERSION,
    items: [{ id: 'w1', target: 'ascertain' }, { id: 'w2', target: 'resilient' }],
    attempts: [{ id: 'a1' }],
    readings: [],
    reports: [],
  };
  const env = buildBackupIntegrityEnvelope(state, '2026-12-22T04:30:00.000Z');
  assert.equal(env.appVersion, '22.27.1');
  assert.equal(env.itemCount, 2);
  assert.equal(env.attemptCount, 1);

  const validRes = verifyBackupIntegrityEnvelope({ ...state, backupIntegrity: env });
  assert.equal(validRes.ok, true);
  assert.equal(validRes.status, 'verified');

  const legacyRes = verifyBackupIntegrityEnvelope({ ...state });
  assert.equal(legacyRes.ok, true);
  assert.equal(legacyRes.status, 'legacy');

  const tamperedRes = verifyBackupIntegrityEnvelope({
    ...state,
    items: [...state.items, { id: 'w3', target: 'tampered' }],
    backupIntegrity: env,
  });
  assert.equal(tamperedRes.ok, false);
  assert.equal(tamperedRes.status, 'mismatch');

  const futureRes = verifyBackupIntegrityEnvelope({ ...state, version: VERSION + 1 });
  assert.equal(futureRes.ok, false);
  assert.equal(futureRes.status, 'future_schema');
});

test('v22.27.1: app.js wires backup integrity & pre-import atomic rollback with zero new buttons and full version parity', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(APP_VERSION, '22.27.1');
  assert.equal(pkg.version, '22.27.1');
  assert.ok(sw.includes('english-cultivation-static-v22.27.1'));
  assert.ok(app.includes('buildBackupIntegrityEnvelope(data,time)'));
  assert.ok(app.includes('verifyBackupIntegrityEnvelope(parsed)'));
  assert.ok(app.includes('PRE_IMPORT_ROLLBACK_KEY'));
  assert.equal(PRE_IMPORT_ROLLBACK_KEY, 'central-english-mastery.pre_import_rollback.v1');
});
