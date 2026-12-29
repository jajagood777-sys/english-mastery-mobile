import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildStreamAContrastRegistry,
  detectLiveDraftContrast,
  resolveContrastSurgeryForItem
} from '../p2-stream-a-contrast.mjs';
import { APP_VERSION, recordsFromLearningPack } from '../core.mjs';

test('v22.21.0 APP_VERSION is 22.21.0 and app.js has zero duplicate discourse/core imports', () => {
  assert.equal(APP_VERSION, '22.21.0');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const discImports = app.match(/from\s+['"]\.\/discourse\.mjs['"]/g) || [];
  const coreImports = app.match(/from\s+['"]\.\/core\.mjs['"]/g) || [];
  assert.equal(discImports.length, 1);
  assert.equal(coreImports.length, 1);
  assert.ok(app.includes('let _s2CardShown=false;'), 'Stage 2 contrast card must render before retry split');
  assert.ok(app.includes("let _s3RenderedCue = '';"), 'Stage 3 must deduplicate Fix cue when already inside contrast card');
  assert.ok(app.includes("r&&r.taskId===task.id"), 'Stage 7 transfer must match row by taskId first');
});

test('v22.21.0 Stage 7 recordsFromLearningPack preserves sideBySideSurgery, fixCue, and knowledgeTrack on transferTasks', () => {
  const pack = recordsFromLearningPack({
    id: 'pack-v22111',
    items: [],
    transfer_tasks: [
      {
        id: 'tr-1',
        prompt: 'Rewrite using despite.',
        reference_answer: 'Despite the rain, we kept going.',
        knowledge_track: 'grammar',
        fix_cue: 'Use despite + noun (no of).',
        side_by_side_surgery: {
          original: 'Despite of the rain, we kept going.',
          upgraded: 'Despite the rain, we kept going.'
        }
      }
    ]
  });
  const tr = pack.transferTasks[0];
  assert.equal(tr.knowledgeTrack, 'grammar');
  assert.equal(tr.fixCue, 'Use despite + noun (no of).');
  assert.equal(pack.pack.transferTasks[0].sideBySideSurgery.original, 'Despite of the rain, we kept going.');
  assert.equal(tr.sideBySideSurgery.upgraded, 'Despite the rain, we kept going.');
});

test('v22.21.0 buildStreamAContrastRegistry ingests state.streamAQueue and overrides generic builtins', () => {
  const state = {
    streamAQueue: [
      {
        atomicCode: 'C012',
        target: 'dwell',
        original: 'Custom wrong dwell at past.',
        upgraded: 'Custom right dwell on the past.',
        fixCue: 'Personal cue for dwell on.'
      }
    ]
  };
  const reg = buildStreamAContrastRegistry(state);
  const hit = reg.byKey.get('dwell');
  assert.ok(hit);
  assert.equal(hit.original, 'Custom wrong dwell at past.');
  assert.equal(hit.fixCue, 'Personal cue for dwell on.');
});

test('v22.21.0 Stage 2 live spelling slip takes priority over static explicit surgery card', () => {
  const item = {
    target: 'capacity',
    sideBySideSurgery: {
      original: 'copacity',
      upgraded: 'capacity',
      fixCue: 'Spell ca-pa-ci-ty.'
    }
  };
  const res = resolveContrastSurgeryForItem(item, {
    stage: 'stage2',
    userAnswer: 'capasity',
    isWrong: true,
    state: {}
  });
  assert.equal(res.source, 'live_spelling_slip');
  assert.equal(res.mode, 'char');
  assert.equal(res.original, 'capasity');
  assert.equal(res.upgraded, 'capacity');
  assert.equal(res.fixCue, 'Spell ca-pa-ci-ty.');
});

test('v22.21.0 word-boundary matching prevents false positives and expanded live draft rules catch IELTS slips', () => {
  const noFalseHit = resolveContrastSurgeryForItem(
    { text: 'The cave dweller lit a fire.' },
    { stage: 'stage5', userAnswer: '', isWrong: false, state: {} }
  );
  assert.equal(noFalseHit, null, 'dwell must not falsely match dweller');

  const hitDespite = detectLiveDraftContrast('Despite of the delay, the project succeeded.');
  assert.ok(hitDespite);
  assert.equal(hitDespite.upgraded, 'despite the delay, the project succeeded.');

  const hitDiscuss = detectLiveDraftContrast('We need to discuss about this policy today.');
  assert.ok(hitDiscuss);
  assert.equal(hitDiscuss.upgraded, 'We need to discuss this policy today.');

  const hitUncount = detectLiveDraftContrast('She gave me useful advices before the test.');
  assert.ok(hitUncount);
  assert.equal(hitUncount.upgraded, 'She gave me useful advice before the test.');
});
