import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  splitWordSyllables,
  computeFsrsRetrievability,
  collectDailyStudyActivityMap,
  computeHomeRingMetrics,
  buildPastFutureHeatmapCells,
  computeFsrsStabilityTiers,
  buildFullLearnerDictionaryLinks,
  classifyZipfFrequency,
  fetchEnrichedDictionaryExtras,
  buildWordStatusLookup,
  computePassageStatusStats,
  analyzeOutputRichness,
  computeWordUpgradeDiff,
  tactileSynth,
} from '../p2-flagship-v21.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

test('v22.40.0 syllable splitter groups multi-syllable words cleanly', () => {
  const parts = splitWordSyllables('conspicuous');
  assert.ok(Array.isArray(parts) && parts.length >= 2);
  assert.equal(parts.join(''), 'conspicuous');
  assert.deepEqual(splitWordSyllables('take off'), ['take', ' ', 'off']);
});

test('v22.40.0 FSRS retrievability curve decays monotonically from 1.0 to 0.9 at t=S', () => {
  const r0 = computeFsrsRetrievability(0, 10);
  const rAtS = computeFsrsRetrievability(10, 10);
  const rLater = computeFsrsRetrievability(30, 10);
  assert.equal(r0, 1);
  assert.ok(Math.abs(rAtS - 0.9) < 0.01, `expected ~0.9 at t=S, got ${rAtS}`);
  assert.ok(rLater < rAtS && rLater > 0);
});

test('v22.40.0 home rings & split heatmap + stability tiers compute bounded metrics', () => {
  const now = new Date();
  const futureDate = new Date(now.getTime() + 3 * 86400000).toISOString();
  const mockData = {
    attempts: [{ at: now.toISOString() }, { at: now.toISOString() }],
    vocabularyAttempts: [{ at: now.toISOString() }],
    sessions: [{ endedAt: now.toISOString(), activeMs: 600000, count: 12 }],
    dailyJourney: { readingDoneIds: ['r1'] },
    readings: [{ id: 'r1' }],
    readingRetellingAttempts: [{ firstSubmittedAt: now.toISOString() }],
    fsrsState: {
      w1: { stability: 45, nextReview: futureDate },
      w2: { stability: 12, nextReview: futureDate },
      w3: { stability: 2, nextReview: futureDate },
    },
    items: [],
  };
  const rings = computeHomeRingMetrics(mockData, { due: 8, todayMinutes: 10 });
  assert.ok(rings.overallPct >= 0 && rings.overallPct <= 100);
  assert.ok(rings.inputPct === 100);

  const cells = buildPastFutureHeatmapCells(mockData, null, { pastDays: 14, futureDays: 7 });
  assert.equal(cells.length, 21);
  assert.equal(cells.filter(c => c.kind === 'future').length, 7);
  assert.ok(cells.some(c => c.kind === 'future' && c.count === 3));

  const tiers = computeFsrsStabilityTiers(mockData);
  assert.equal(tiers.mastered, 1);
  assert.equal(tiers.consolidating, 1);
  assert.equal(tiers.shortTerm, 1);
  assert.equal(tiers.medianStability, 12);
});

test('v22.40.0 zero-backend dictionary links, frequency tier, and mock CORS fetch pipeline', async () => {
  const links = buildFullLearnerDictionaryLinks('resilient');
  assert.ok(links.oxford.includes('oxfordlearnersdictionaries.com'));
  assert.ok(links.longman.includes('ldoceonline.com'));
  assert.ok(links.cambridge.includes('dictionary.cambridge.org'));
  assert.ok(links.collocation.includes('freecollocation.com'));
  assert.ok(links.youglish.includes('youglish.com'));

  assert.equal(classifyZipfFrequency(500), 'Core A1-B1');
  assert.equal(classifyZipfFrequency(20), 'Common B2');
  assert.equal(classifyZipfFrequency(1.5), 'Academic C1');

  const fakeFetch = async (url) => ({
    ok: true,
    json: async () => {
      if (url.includes('sp=')) return [{ word: 'resilient', numSyllables: 3, tags: ['adj', 'f:1.33'] }];
      if (url.includes('rel_jjb=')) return [{ word: 'remarkably' }, { word: 'the' }];
      if (url.includes('rel_syn=')) return [{ word: 'tough' }, { word: 'adaptable' }];
      if (url.includes('tatoeba')) return { data: [{ text: 'Children are remarkably resilient in tough times.' }] };
      return [];
    }
  });
  const extras = await fetchEnrichedDictionaryExtras('resilient', { fetchImpl: fakeFetch });
  assert.equal(extras.syllables, 3);
  assert.equal(extras.freqTier, 'Academic C1');
  assert.deepEqual(extras.collocations, ['remarkably resilient']);
  assert.deepEqual(extras.synonyms, ['tough', 'adaptable']);
  assert.equal(extras.sentences.length, 1);
});

test('v22.40.0 reading status lookup, coverage stats, output richness & word upgrade diff', () => {
  const lookup = buildWordStatusLookup({
    masteredVocabWords: ['approach', 'strategy'],
    items: [{ kind: 'word', target: 'resilient', status: 'V' }],
  });
  const cov = computePassageStatusStats('The resilient approach requires a coherent strategy.', lookup);
  assert.ok(cov.learningCount >= 1);
  assert.ok(cov.knownCount >= 2);
  assert.ok(cov.unknownWords.includes('coherent'));

  const rich = analyzeOutputRichness('Um basically I think we should analyze the significant impact and strategy strategy strategy.');
  assert.ok(rich.awlHits.includes('analyze'));
  assert.ok(rich.awlHits.includes('significant'));
  assert.ok(rich.fillers >= 2);
  assert.ok(rich.overused.some(x => x.startsWith('strategy')));

  const ops = computeWordUpgradeDiff('I think this is very good.', 'I contend this approach is remarkably effective.');
  assert.ok(ops.some(o => o.type === 'del' && o.text === 'very'));
  assert.ok(ops.some(o => o.type === 'ins' && o.text === 'remarkably'));
  assert.equal(typeof tactileSynth.wordClear, 'function');
});

test('v22.40.0 release assets, sw.js cache registration, and CSS liquid glass rules are wired', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  assert.ok(sw.includes('english-cultivation-static-v22.40.0'));
  assert.ok(sw.includes('./p2-flagship-v21.mjs'));
  assert.ok(sw.includes('./release-safety.mjs'));
  assert.ok(sw.includes('english-cultivation-static-v19.5.1'));
  assert.ok(app.includes("from './p2-flagship-v21.mjs'"));
  assert.ok(app.includes('installFlagshipInteractions()'));
  assert.ok(css.includes('.yd-rings-card'));
  assert.ok(css.includes('.yd-hm-grid'));
  assert.ok(css.includes('.yd-slot-board'));
  assert.ok(css.includes('.yd-sheet-grabber'));
});

test('v22.40.0 regression lock: .site-header.is-scrolled never sets backdrop-filter (prevents iOS fixed bottom-nav disappearing)', () => {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const m = css.match(/\.site-header\.is-scrolled\s*\{[^}]*\}/);
  assert.ok(m, '.site-header.is-scrolled rule should exist');
  assert.ok(!/backdrop-filter|transform|filter/i.test(m[0]), 'site-header.is-scrolled must not create a containing block');
});

test('v22.40.0 daily check-in counts live study activity without needing completed sessions or exported reports', () => {
  const today = new Date().toISOString().slice(0, 10);
  const liveOnlyData = {
    sessions: [],
    reports: [],
    studyTimeByDay: { [today]: 420000 }, // 7 min live study
    dailyJourney: { readingMs: 600000, vocabularyMs: 300000 },
    items: [],
  };
  const actMap = collectDailyStudyActivityMap(liveOnlyData);
  assert.ok(actMap.has(today));
  assert.ok(actMap.get(today).ms >= 420000);
  const rings = computeHomeRingMetrics(liveOnlyData, { due: 10, todayMinutes: 7 });
  assert.ok(rings.reviewPct > 0, 'Review ring should light up from live vocabularyMs');
  assert.ok(rings.inputPct > 0, 'Input ring should light up from live readingMs');
  assert.ok(rings.outputPct > 0, 'Output ring should light up from live study minutes');
});
