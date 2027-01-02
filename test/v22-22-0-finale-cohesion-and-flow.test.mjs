import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  analyzeCohesionChain,
  buildCohesionChainSvg,
  analyzeEpistemicStance,
  matchTargetWordFamily,
  summarizeCohesionStanceEvidence,
  formatCohesionStanceMarkdown,
} from '../p2-output-cohesion-stance.mjs';
import {
  normalizeChunkContextTask,
  tokenizeMicroContextPassage,
} from '../p2-chunk-context-arena.mjs';
import { englishSpellingCue } from '../english-first.mjs';
import { forecastWorkloadPareto, measureTrueRetentionDrift } from '../fsrs-engine.mjs';
import { executeSafeModeCacheReset } from '../p2-pwa-resilience-backup-engine.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

test('v22.59.2 Mode B Micro-Context Sniper: {{b1}} and {{b2}} tokenize cleanly and expand fullTextEn', () => {
  const rawTask = {
    id: 'cc-c012',
    mode: 'micro_context',
    passageEn: "Instead of trying to {{b1}} yesterday's mistake, write down one clear fix and focus on making {{b2}} every week.",
    blanks: [
      { id: 'b1', answer: 'erase', options: ['erase', 'throw', 'break', 'drop'] },
      { id: 'b2', answer: 'steady progress', options: ['steady progress', 'heavy progress', 'tall progress', 'hard progress'] },
    ],
  };
  const task = normalizeChunkContextTask(rawTask, 0);
  assert.ok(task, 'Task should normalize cleanly');
  assert.equal(
    task.fullTextEn,
    "Instead of trying to erase yesterday's mistake, write down one clear fix and focus on making steady progress every week."
  );

  const tokens = tokenizeMicroContextPassage(task.passageEn, task.blanks);
  const blanks = tokens.filter(t => t.type === 'blank');
  assert.equal(blanks.length, 2, 'Should produce exactly 2 clickable blank tokens');
  assert.equal(blanks[0].blank.id, 'b1');
  assert.equal(blanks[1].blank.id, 'b2');
  assert.ok(!tokens.some(t => t.type === 'text' && t.text.includes('{{b')), 'No raw {{bN}} tokens may remain');
});

test('v22.59.2 Spelling Forge: multi-word sentence_cloze preserves meaningClue and emits phraseClue', () => {
  const task = {
    id: 'G007',
    promptMode: 'sentence_cloze',
    target: 'not only did',
    cueEn: 'Inversion structure used at the start of a sentence to emphasize two related results',
    example: 'Not only did the plan cut costs, but it also raised quality.',
  };
  const clue = englishSpellingCue(task);
  assert.ok(clue.sentenceCloze.includes('_____'), 'sentenceCloze should mask target phrase');
  assert.ok(clue.meaningClue.includes('Inversion structure'), 'meaningClue must not be dropped in sentence_cloze');
  assert.ok(clue.phraseClue.includes('3-word phrase'), `Expected multi-word phraseClue, got: ${clue.phraseClue}`);
  assert.ok(clue.phraseClue.includes('3 + 4 + 3 letters'), `Expected word lengths in phraseClue, got: ${clue.phraseClue}`);
  assert.ok(clue.phraseClue.includes('n__ o___ d__'), `Expected first-letter mask in phraseClue, got: ${clue.phraseClue}`);
});

test('v22.59.2 Stage 4+5 merge: app.js merges Sentences & Listening into Listen & Sentences while preserving listening-only fallback', () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(appJs.includes("sentences:'Listen & Sentences'"), 'JOURNEY_LABELS.sentences must be Listen & Sentences');
  assert.ok(appJs.includes("options.journeyStage==='sentences'&&(item.kind==='sentence'||item.module==='listening')"), 'itemsForScope must merge sentence and listening items into sentences stage');
  assert.ok(appJs.includes("actionRow.append(btn(allFilled ? 'Check All Blanks ✓'"), 'Mode B Check All Blanks button must be appended properly to actionRow');
  assert.ok(!appJs.includes("div('cc-action-row', btn("), 'Buggy 2-arg div() call that hid Mode B submit button must be gone');
});

test('v22.59.2 Cohesion Chain, Epistemic Stance & Derivational Word-Family Matcher + 500-round fuzz', () => {
  const text = [
    'Urban transit investment may improve regional productivity over time.',
    'Because this productivity gain reduces commute friction, local employers tend to expand hiring.',
    'However, transit budgets generally require careful oversight to prevent delays.',
  ].join(' ');
  const coh = analyzeCohesionChain(text);
  assert.equal(coh.sentenceCount, 3);
  assert.ok(coh.overlapRatio >= 0 && coh.overlapRatio <= 1);
  assert.equal(coh.benchmark, 0.442);

  const svg = buildCohesionChainSvg(coh);
  assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));

  const stance = analyzeEpistemicStance(text);
  assert.ok(stance.hedges >= 2, `Should detect academic hedges (may, tend to, generally), got ${stance.hedges}`);
  assert.equal(stance.status, 'balanced');

  const fam = matchTargetWordFamily('The city built a sustainable network and sustained growth.', 'sustain');
  assert.equal(fam.matched, true);
  assert.ok(fam.matchedForm === 'sustainable' || fam.matchedForm === 'sustained');

  const ev = summarizeCohesionStanceEvidence([
    { firstAnswer: text },
  ]);
  assert.equal(ev.analyzed_drafts, 1);
  const md = formatCohesionStanceMarkdown(ev);
  assert.ok(md.includes('Cohesion') && md.includes('Stance'));

  // 500-round fuzz for crash safety
  for (let i = 0; i < 500; i++) {
    const sample = i % 3 === 0 ? '' : `Sentence ${i} always proves ${'word '.repeat(i % 7)}. Maybe another sentence ${i} tends to link.`;
    const c = analyzeCohesionChain(sample);
    assert.ok(Number.isFinite(c.overlapRatio));
    const st = analyzeEpistemicStance(sample);
    assert.ok(Number.isFinite(st.hedges));
  }
});

test('v22.59.2 FSRS-6 Workload-vs-DR Pareto Forecaster & Empirical True Retention Drift', () => {
  const fsrsMap = {
    '1': { s: 12, d: 5, reps: 4, lapses: 0 },
    '2': { s: 4, d: 7, reps: 2, lapses: 1 },
    '3': { s: 30, d: 4, reps: 6, lapses: 0 },
  };
  const pareto = forecastWorkloadPareto(fsrsMap);
  assert.equal(pareto.cardCount, 3);
  assert.ok(Array.isArray(pareto.points) && pareto.points.length >= 3);
  assert.ok(pareto.points[pareto.points.length - 1].expectedDailyReviews >= pareto.points[0].expectedDailyReviews);

  const driftMap = {
    '1': {
      reviewLog: Array.from({ length: 20 }, (_, i) => ({
        rating: i < 16 ? 3 : 1,
        elapsedDays: 5,
      })),
    },
  };
  const drift = measureTrueRetentionDrift(driftMap, { desiredRetention: 0.90, minSamples: 20 });
  assert.equal(drift.samples, 20);
  assert.ok(Math.abs(drift.trueR - 0.80) < 0.001);
  assert.equal(drift.status, 'under');
});

test('v22.59.2 Safe-Mode Cache Reset preserves audio cache by default', async () => {
  const deleted = [];
  const mockCaches = {
    keys: async () => ['english-cultivation-static-v22.21.0', 'english-cultivation-audio-v1'],
    delete: async (k) => { deleted.push(k); return true; },
  };
  const res = await executeSafeModeCacheReset({ cachesObj: mockCaches, nav: null });
  assert.equal(res.deletedCaches, 1);
  assert.deepEqual(deleted, ['english-cultivation-static-v22.21.0']);
});
