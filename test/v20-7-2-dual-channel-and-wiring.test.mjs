import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_VERSION,
  importDualChannelBridgePayload,
  recordDeferredSpeakingCheck,
  migrateBackupPayload,
  mergeBackupState,
  buildBattleReport
} from '../core.mjs';

test('v20.8.40: APP_VERSION is 20.8.40', () => {
  assert.equal(APP_VERSION, '20.8.40');
});

test('v20.8.40: importDualChannelBridgePayload imports items without suppressing existing web items', () => {
  const state = {
    items: [{ id: 'w1', kind: 'word', target: 'ephemeral', status: 'N', dueAt: '2026-12-05' }],
    attempts: [],
    sessions: []
  };
  const bridge = {
    schema_version: 'yandao_unified_dual_channel_v1.0',
    exported_at_bjt: '2026-12-05T11:08:00+08:00',
    paper_never_suppresses_web: true,
    active_web_bridge_items: [
      { id: 'spk_1', track: 'speaking_frames', title: 'T01 Feedback', wrong_form: 'most recently', right_form: 'most recent one I got', paper_exposures: 3, suppress_on_web: false },
      { id: 'phn_1', track: 'phonics_pronunciation', title: 'Pronunciation Rescue: gauge', right_form: 'gauge /ɡeɪdʒ/', paper_exposures: 2, suppress_on_web: false }
    ]
  };
  const res = importDualChannelBridgePayload(state, bridge);
  assert.equal(res.added, 2);
  assert.equal(res.total, 2);
  assert.equal(res.paper_never_suppresses_web, true);
  assert.equal(state.items.length, 1);
  assert.equal(state.items[0].status, 'N');
  assert.equal(state.dualChannelBridge.items.every(x => x.suppress_on_web === false), true);
});

test('v20.8.40: migrateBackupPayload & mergeBackupState preserve deferredSpeakingChecks and dualChannelBridge', () => {
  const state = {
    items: [{ id: 'w1', kind: 'word', target: 'tenuous' }],
    attempts: [],
    sessions: []
  };
  recordDeferredSpeakingCheck(state, 'task-01', { anchorUsed: true, targetReused: true });
  importDualChannelBridgePayload(state, {
    schema_version: 'yandao_unified_dual_channel_v1.0',
    paper_never_suppresses_web: true,
    active_web_bridge_items: [{ id: 'grm_1', track: 'grammar_complex', title: 'Only when inversion', suppress_on_web: false }]
  });
  const migrated = migrateBackupPayload(state);
  assert.ok(migrated.deferredSpeakingChecks['task-01']);
  assert.equal(migrated.dualChannelBridge.items.length, 1);
  assert.equal(migrated.dualChannelBridge.paper_never_suppresses_web, true);

  const merged = mergeBackupState({ items: [], attempts: [], sessions: [] }, migrated);
  assert.ok(merged.deferredSpeakingChecks['task-01']);
  assert.equal(merged.dualChannelBridge.items.length, 1);

  const report = buildBattleReport({
    session: { id: 's1', mode: 'journey', startedAt: '2026-12-05T03:00:00Z' },
    attempts: [],
    items: migrated.items,
    deferredSpeakingChecks: migrated.deferredSpeakingChecks,
    dualChannelBridge: migrated.dualChannelBridge
  });
  assert.ok(report.deferred_speaking_checks['task-01']);
  assert.equal(report.dual_channel_bridge_summary.total_items, 1);
  assert.equal(report.dual_channel_bridge_summary.paper_never_suppresses_web, true);
});
