import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBattleReport } from '../core.mjs';
import { collectCrossModuleLexicon } from '../cross-link.mjs';
import { extractLearnedVocabPool } from '../complex-imitation.mjs';
import { selectTodayMissionWords } from '../pipeline-mastery.mjs';
import { buildRadioPlaylist } from '../radio.mjs';

test('v22.43.0: whitelisted masteredVocabWords flow into Battle Report, Reading Cross-Link, Complex Lab, Mission Output, and Pocket Radio', () => {
  const mastered = ['permeate', 'propagate', 'amber'];
  const archive = [
    { id: 'arch:permeate', target: 'permeate', target_sense: 'spread through every part', example_en: 'Rainwater permeated the dry soil.' },
    { id: 'arch:amber', target: 'amber', target_sense: 'yellow-brown warning light', example_en: 'An amber light flashed on the panel.' }
  ];

  // 1. Battle Report exports story_recycle_whitelist for Gemini story generation
  const report = buildBattleReport({
    session: { id: 's1', startedAt: '2026-12-01T01:00:00Z', endedAt: '2026-12-01T01:10:00Z', activeMs: 600000 },
    attempts: [],
    masteredVocabWords: mastered
  });
  assert.equal(report.story_recycle_whitelist.count, 3);
  assert.deepEqual(report.story_recycle_whitelist.mastered_vocab_words, ['permeate', 'propagate', 'amber']);
  assert.equal(report.story_recycle_whitelist.policy, 'skip_vocab_drill_reuse_in_stories_and_output');

  // 2. Reading Cross-Link highlights whitelisted words as '✨ 白名单复现'
  const lex = collectCrossModuleLexicon({ masteredVocabWords: mastered });
  const permLex = lex.find(x => x.key === 'permeate');
  assert.ok(permLex && permLex.badge === '✨ Mastered Echo' && permLex.priority === 65);

  // 3. Complex Imitation Lab reserves priority slots for whitelisted words
  const pool = extractLearnedVocabPool({
    dailyPack: { vocabularyPractice: Array.from({ length: 30 }, (_, i) => ({ target: `word${i}` })) },
    masteredVocabWords: mastered
  }, 24);
  assert.ok(pool.some(x => x.word === 'permeate' && x.source === 'Mastered Echo'));

  // 4. Mission Words for micro-writing/speaking reserves 1 slot for a whitelisted word
  const mission = selectTodayMissionWords({
    dailyPack: { vocabularyPractice: [{ target: 'dock' }, { target: 'pier' }, { target: 'ferry' }, { target: 'gauge' }] },
    masteredVocabWords: mastered
  }, 4);
  assert.equal(mission.length, 4);
  assert.ok(mission.some(m => m.source === 'Mastered Echo'));

  // 5. Pocket Radio today_full injects whitelisted refresher tracks with example audio
  const tracks = buildRadioPlaylist({
    channel: 'today_full',
    scope: 'all',
    masteredVocabWords: mastered,
    originalWordArchive: archive
  });
  const permTrack = tracks.find(t => t.kind === 'mastered_recycle' && t.title === 'permeate');
  assert.ok(permTrack);
  assert.equal(permTrack.badge, '✨ Mastered Refresh');
  assert.deepEqual(permTrack.segments, ['permeate', 'Rainwater permeated the dry soil.']);
});
