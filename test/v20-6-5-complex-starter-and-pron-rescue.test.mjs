import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION, migrateBackupPayload, mergeBackupState } from '../core.mjs';
import { COMPLEX_FRAME_TYPES, buildComplexStage3Starter, buildLinkedComplexDrill } from '../complex-imitation.mjs';
import { PERSONAL_PRONUNCIATION_RESCUE_CARDS, listPronunciationRescueCards, buildCompanionBattleReport, summarizeCompanionEvidence } from '../adaptive-companion.mjs';

test('v20.8.18 bumps APP_VERSION and sw.js cache to 20.8.18', () => {
  assert.equal(APP_VERSION, '20.8.18');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /english-cultivation-static-v20\.8\.18/);
});

test('v20.8.18 buildComplexStage3Starter generates valid 3-18 word half-sentence starters with trigger and target word across all 8 complex frames', () => {
  assert.equal(COMPLEX_FRAME_TYPES.length, 8);
  for (const frame of COMPLEX_FRAME_TYPES) {
    const starter = buildComplexStage3Starter({ frameId: frame.id }, frame, [{ word: 'resilient' }]);
    const words = starter.trim().split(/\s+/).filter(Boolean);
    assert.ok(words.length >= 3 && words.length <= 18, `Frame ${frame.id} starter word count out of range: ${starter}`);
    assert.ok(starter.toLowerCase().includes('resilient'), `Frame ${frame.id} starter missing target word: ${starter}`);
    const hasTrigger = frame.triggers.some(t => starter.toLowerCase().includes(t.replace(/^,\s*/, '').toLowerCase()));
    assert.ok(hasTrigger, `Frame ${frame.id} starter missing trigger (${frame.triggers.join(' | ')}): ${starter}`);
  }
  const linked = buildLinkedComplexDrill({ topicId: 'work_routine', drillIndex: 0, learnedWords: ['momentum', 'clarity'] });
  assert.ok(linked.stage3Starter && linked.stage3Starter.includes('momentum'));
});

test('v20.8.18 Companion Lab includes 14 Personal Fossilized Pronunciation Rescue Cards and persists pronRescueDoneIds end-to-end', () => {
  assert.equal(PERSONAL_PRONUNCIATION_RESCUE_CARDS.length, 14);
  const cards = listPronunciationRescueCards({});
  assert.equal(cards.length, 14);
  const words = cards.map(c => c.word);
  for (const expected of ['gauge', 'scarce', 'pivotal', 'oasis', 'repatriate', 'beacon', 'world', 'ruins', 'river', 'strolled', 'embarrassed', 'beside', 'enormous', 'vowel']) {
    assert.ok(words.includes(expected), `Missing pronunciation rescue word: ${expected}`);
  }
  for (const c of cards) {
    assert.ok(c.ipa.startsWith('/'), `Invalid IPA for ${c.word}: ${c.ipa}`);
    assert.ok(c.rhymeAnchor.length >= 5, `Missing rhymeAnchor for ${c.word}`);
    const wc = c.microSentence.trim().split(/\s+/).length;
    assert.ok(wc >= 5 && wc <= 10, `Micro-sentence word count (${wc}) out of range for ${c.word}: ${c.microSentence}`);
  }

  const prog = { doneIds: ['s-a'], pronRescueDoneIds: ['pron-gauge', 'pron-beacon'], recordingIds: { 'pron-rescue-gauge': ['rec-g1'] } };
  const rep = buildCompanionBattleReport({ progress: prog, appVersion: '20.8.18' });
  assert.equal(rep.summary.pron_rescue_done, 2);
  assert.deepEqual(rep.pron_rescue_done_ids, ['pron-gauge', 'pron-beacon']);

  const state = {
    version: 2,
    items: [],
    attempts: [],
    sessions: [],
    companionState: {
      activeModuleId: 'phonics-day-01',
      progress: { 'phonics-day-01': prog }
    }
  };
  const ev = summarizeCompanionEvidence(state);
  assert.equal(ev.modules[0].pron_rescue_done, 2);

  const migrated = migrateBackupPayload(state);
  assert.deepEqual(migrated.companionState.progress['phonics-day-01'].pronRescueDoneIds, ['pron-gauge', 'pron-beacon']);
  const merged = mergeBackupState(state, {
    companionState: {
      activeModuleId: 'phonics-day-01',
      progress: { 'phonics-day-01': { pronRescueDoneIds: ['pron-oasis'] } }
    }
  });
  assert.deepEqual(merged.companionState.progress['phonics-day-01'].pronRescueDoneIds.sort(), ['pron-beacon', 'pron-gauge', 'pron-oasis']);

  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /complex-stage3-starter-btn/);
  assert.match(app, /pron_rescue/);
});
