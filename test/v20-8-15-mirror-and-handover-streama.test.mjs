import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStateProgressScore, pickNewerStateSnapshot } from '../state-mirror.mjs';
import { buildBattleReport, battleReportMarkdown } from '../core.mjs';
import { appendStreamAToBattleReport } from '../p0-dual-channel-bridge.mjs';
import { handoverEntries } from '../handover.mjs';

test('v20.8.41: computeStateProgressScore protects streamAQueue, dualChannelBridge, and deferredSpeakingChecks during IndexedDB recovery', () => {
  const base = { stateRevision: 5, items: [], attempts: [], sessions: [] };
  const withStreamA = {
    ...base,
    streamAQueue: [{ id: 'sa:1', term: 'pervade', kind: 'word' }],
    dualChannelBridge: { items: [{ id: 'dc:1', term: 'mitigate', suppress_on_web: false }] },
    deferredSpeakingChecks: { t1: { used_chunk: true } }
  };
  assert.equal(computeStateProgressScore(base), 0);
  assert.equal(computeStateProgressScore(withStreamA), 3);
  assert.equal(pickNewerStateSnapshot(base, withStreamA), 'idb');
});

test('v20.8.41: battleReportMarkdown and handover ZIP natively include Stream A queue without duplication', () => {
  const queue = [
    { id: 'sa:1', term: 'pervade', kind: 'word', note: '弥漫', source: 'vocabulary_stage' },
    { id: 'sa:2', term: 'mitigate', kind: 'spelling', note: '缓解', source: 'spelling_forge' }
  ];
  const report = buildBattleReport({
    session: { id: 's-20815', startedAt: '2026-12-05T18:00:00Z', endedAt: '2026-12-05T18:10:00Z', activeMs: 600000, mode: 'journey' },
    attempts: [],
    items: [],
    streamAQueue: queue
  });
  const md = battleReportMarkdown(report);
  assert.match(md, /## Stream A Nightly Print Queue/);
  assert.match(md, /pervade/);
  assert.match(md, /mitigate/);

  // appendStreamAToBattleReport must not duplicate the section
  const deduped = appendStreamAToBattleReport(md, { streamAQueue: queue });
  const headingMatches = deduped.match(/## Stream A Nightly Print Queue/g) || [];
  assert.equal(headingMatches.length, 1);

  const pkg = handoverEntries({
    report,
    feedback: { stream_a_queue: queue },
    pack: null,
    sourcePack: { unavailableReason: 'none' },
    recordings: []
  });
  const brJson = JSON.parse(new TextDecoder().decode(pkg.entries.find(e => e.name === 'battle-report.json').bytes));
  const fbJson = JSON.parse(new TextDecoder().decode(pkg.entries.find(e => e.name === 'central-feedback.json').bytes));
  assert.equal(brJson.stream_a_queue.length, 2);
  assert.equal(fbJson.stream_a_queue.length, 2);
});
