import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateBackup, mergeBackupState, compactStateForStorage, buildBattleReport } from '../core.mjs';
import { buildThreeAnchorSpeakingCue } from '../sla-enhancers.mjs';
import { handoverEntries } from '../handover.mjs';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const cssSrc = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.40.0 Bug 1: app.js imports buildThreeAnchorSpeakingCue so Transfer stage never crashes', () => {
  assert.match(appSrc, /import\s+\{[^}]*\bbuildThreeAnchorSpeakingCue\b[^}]*\}\s+from\s+['"]\.\/sla-enhancers\.mjs['"]/);
  const cue = buildThreeAnchorSpeakingCue({ prompt: 'Describe an important habit you developed', targetExpression: 'stick to a routine' });
  assert.ok(cue && Array.isArray(cue.anchors) && cue.anchors.length >= 1);
  assert.match(appSrc, /function recoverCurrentJourney\(\)/);
});

test('v22.40.0 Bug 2: journey flow ribbon scrolls horizontally without calling act.scrollIntoView (prevents iOS scroll-to-top yank)', () => {
  const start = appSrc.indexOf('function renderJourneyFlowRibbon(');
  const end = appSrc.indexOf('function renderDiscourseDiagnosticCard(', start);
  assert.ok(start >= 0 && end > start);
  const snippet = appSrc.slice(start, end);
  assert.doesNotMatch(snippet, /act\.scrollIntoView/);
  assert.match(snippet, /pills\.scrollTo\(\{\s*left:\s*targetLeft/);
});

test('v22.40.0 Bug 3: streamAQueue survives validateBackup, mergeBackupState, compactStateForStorage, and enters handover ZIP', () => {
  const sampleQueue = [
    { id: 'sa:1', term: 'pervade', reason: 'web_struggled', addedAt: '2026-12-05T14:00:00.000Z' },
    { id: 'sa:2', term: 'mitigate', reason: 'web_struggled', addedAt: '2026-12-05T14:01:00.000Z' }
  ];
  const baseState = {
    version: '22.40.0',
    items: [],
    attempts: [],
    sessions: [],
    streamAQueue: sampleQueue
  };
  const validated = validateBackup(baseState);
  assert.equal(validated.streamAQueue.length, 2);
  assert.equal(validated.streamAQueue[0].term, 'pervade');

  const merged = mergeBackupState(
    { ...validated, streamAQueue: [sampleQueue[0]] },
    { ...validated, streamAQueue: [sampleQueue[1]] }
  );
  assert.equal(merged.streamAQueue.length, 2);

  const compacted = compactStateForStorage(validated, { aggressive: true });
  assert.equal(compacted.streamAQueue.length, 2);

  const report = buildBattleReport({
    session: { id: 's1', startedAt: '2026-12-05T13:00:00Z', endedAt: '2026-12-05T13:20:00Z', activeMs: 600000, mode: 'journey' },
    attempts: [],
    items: [],
    streamAQueue: sampleQueue
  });
  assert.equal(report.stream_a_queue.length, 2);

  const pkg = handoverEntries({
    report,
    feedback: { stream_a_queue: sampleQueue },
    pack: null,
    sourcePack: { unavailableReason: 'none' },
    recordings: []
  });
  const names = pkg.entries.map(e => e.name);
  assert.ok(names.includes('battle-report.json'));
  assert.ok(names.includes('central-feedback.json'));
  const brJson = JSON.parse(new TextDecoder().decode(pkg.entries.find(e => e.name === 'battle-report.json').bytes));
  const fbJson = JSON.parse(new TextDecoder().decode(pkg.entries.find(e => e.name === 'central-feedback.json').bytes));
  assert.equal(brJson.stream_a_queue.length, 2);
  assert.equal(fbJson.stream_a_queue.length, 2);
});

test('v22.40.0 Bug 4: Zen Focus Mode has real CSS rules and user toast feedback', () => {
  assert.match(cssSrc, /html\.zen-focus-mode\s+\.site-header/);
  assert.match(cssSrc, /html\.zen-focus-mode\s+\.mobile-nav/);
  assert.match(cssSrc, /html\.zen-focus-mode\s+\.journey-flow-pills/);
  assert.match(appSrc, /Focus Mode on/);
});
