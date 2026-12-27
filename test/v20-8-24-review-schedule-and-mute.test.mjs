import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReviewLadderBjt,
  isWordMuted,
  muteWordForDays,
  unmuteWord,
  listActiveMutedWords,
} from '../p1-review-schedule-mute.mjs';
import {
  APP_VERSION,
  migrateBackupPayload,
  mergeBackupState,
  buildBattleReport,
  battleReportMarkdown,
} from '../core.mjs';
import { computeStateProgressScore } from '../state-mirror.mjs';

test('v20.8.24 APP_VERSION and BJT review ladder calculate exact +1/+3/+7/+14/+30 dates', () => {
  assert.equal(APP_VERSION, '22.10.1');
  const res = computeReviewLadderBjt('2026-12-06');
  assert.equal(res.baseDate, '2026-12-06');
  assert.equal(res.nextBlindCheck, '2026-12-07');
  assert.deepEqual(
    res.ladder.map(x => x.dueDate),
    ['2026-12-07', '2026-12-10', '2026-12-17', '2026-12-31', '2027-01-30']
  );
  assert.ok(res.summaryText.includes('12/07'));
});

test('v20.8.24 14-day word mute helpers pause, expire, and unmute cleanly', () => {
  let muted = muteWordForDays({}, 'Enormous', 14, '2026-12-06');
  assert.equal(muted.enormous, '2026-12-20');
  assert.equal(isWordMuted(muted, 'enormous', '2026-12-06'), true);
  assert.equal(isWordMuted(muted, 'enormous', '2026-12-20'), true);
  assert.equal(isWordMuted(muted, 'enormous', '2026-12-21'), false);
  assert.deepEqual(listActiveMutedWords(muted, '2026-12-07'), [{ word: 'enormous', until: '2026-12-20' }]);

  muted = unmuteWord(muted, 'ENORMOUS');
  assert.equal(isWordMuted(muted, 'enormous', '2026-12-07'), false);
});

test('v20.8.24 mutedWordsUntil survives backup migrate/merge, IDB progress score, and battle report export', () => {
  const migrated = migrateBackupPayload({
    version: 4.3,
    items: [],
    attempts: [],
    sessions: [],
    mutedWordsUntil: { enormous: '2026-12-20', invalid: 'bad-date' },
  });
  assert.deepEqual(migrated.mutedWordsUntil, { enormous: '2026-12-20' });

  const merged = mergeBackupState(
    { items: [], attempts: [], mutedWordsUntil: { enormous: '2026-12-20' } },
    { items: [], attempts: [], mutedWordsUntil: { scarce: '2026-12-21' } }
  );
  assert.deepEqual(merged.mutedWordsUntil, { enormous: '2026-12-20', scarce: '2026-12-21' });

  const scoreBase = computeStateProgressScore({ items: [], attempts: [] });
  const scoreWithMute = computeStateProgressScore({ items: [], attempts: [], mutedWordsUntil: { enormous: '2026-12-20' } });
  assert.ok(scoreWithMute > scoreBase);

  const report = buildBattleReport({
    session: { id: 's1', startedAt: '2026-12-07T01:00:00Z', endedAt: '2026-12-07T01:10:00Z' },
    attempts: [],
    streamAQueue: [{ id: 'sa-1', term: 'scarce', kind: 'word', source: 'webapp' }],
    mutedWordsUntil: { enormous: '2026-12-20' },
    now: new Date('2026-12-07T02:00:00Z'),
  });
  assert.deepEqual(report.muted_words_until, { enormous: '2026-12-20' });
  const md = battleReportMarkdown(report);
  assert.ok(md.includes('Stream A Nightly Print Queue'));
  assert.ok(md.includes('Next blind check'));
  assert.ok(md.includes('enormous'));
});
