import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  READING_LENS_VERSION,
  CURATED_MWE_CHUNKS,
  DISCOURSE_MARKER_GROUPS,
  MAX_ACTIVE_GLOSS_PER_PARAGRAPH,
  scanReadingTextLens,
  estimateWordRetrievability,
  classifyReadingWordTier,
  extractCustomMwePhrases,
  applyReadingChunkHighlights,
  clearReadingChunkHighlights,
  summarizeReadingLensEvidence
} from '../p2-reading-chunk-lens.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

test('v22.14.0: scanReadingTextLens spots curated MWE collocations, custom phrases, and discourse pivots without overlap', () => {
  const sample =
    'However, the new policy may shed light on hidden costs. Therefore, planners must take into account long-term trade-offs, and not yet rush to judgment. Yet, in other words, it can still pave the way for steady reform over the past decade.';
  const res = scanReadingTextLens(sample, { customPhrases: ['steady reform'] });

  const mwePhrases = res.mweSpans.map((s) => s.phrase);
  assert.ok(mwePhrases.includes('shed light on'));
  assert.ok(mwePhrases.includes('take into account'));
  assert.ok(mwePhrases.includes('pave the way for'));
  assert.ok(mwePhrases.includes('steady reform'));

  const contrastMarkers = res.discourseSpans.contrast.map((s) => s.marker);
  assert.ok(contrastMarkers.includes('however'));
  assert.ok(contrastMarkers.includes('yet'));
  // Ensure "not yet" did NOT trigger a false-positive contrast pivot
  assert.equal(res.discourseSpans.contrast.filter((s) => s.marker === 'yet').length, 1);

  assert.ok(res.discourseSpans.cause.some((s) => s.marker === 'therefore'));
  assert.ok(res.discourseSpans.elaborate.some((s) => s.marker === 'in other words'));
  assert.ok(res.summary.chunksSpotted >= 4);
  assert.ok(res.summary.pivotsSpotted >= 4);
  assert.ok(CURATED_MWE_CHUNKS.length >= 50);
  assert.equal(DISCOURSE_MARKER_GROUPS.contrast.length > 5, true);
});

test('v22.14.0: FSRS-6 Fade-to-Clean gloss tiering separates active, peek, and clean words accurately', () => {
  const now = Date.parse('2026-12-29T02:00:00Z');
  const fsrsState = {
    resilient: { s: 25, lapses: 0, lastReviewAt: new Date(now - 2 * 86400000).toISOString() },
    consolidate: { s: 4, lapses: 0, lastReviewAt: new Date(now - 5 * 86400000).toISOString() },
    fragile: { s: 0.5, lapses: 2, lastReviewAt: new Date(now - 2 * 86400000).toISOString() }
  };

  const rHigh = estimateWordRetrievability(fsrsState.resilient, now);
  assert.ok(rHigh !== null && rHigh >= 0.90);

  const cleanTier = classifyReadingWordTier('resilient', fsrsState, [], now);
  assert.equal(cleanTier.tier, 'clean');

  const whitelistTier = classifyReadingWordTier('benchmark', {}, ['benchmark'], now);
  assert.equal(whitelistTier.tier, 'clean');
  assert.equal(whitelistTier.reason, 'mastered_whitelist');

  const peekTier = classifyReadingWordTier('consolidate', fsrsState, [], now);
  assert.equal(peekTier.tier, 'peek');

  const activeTier = classifyReadingWordTier('fragile', fsrsState, [], now);
  assert.equal(activeTier.tier, 'active');

  const unseenTier = classifyReadingWordTier('unseenword', fsrsState, [], now);
  assert.equal(unseenTier.tier, 'active');
  assert.equal(MAX_ACTIVE_GLOSS_PER_PARAGRAPH, 4);
});

test('v22.14.0: extractCustomMwePhrases filters single words and keeps 2-5 word expressions', () => {
  const phrases = extractCustomMwePhrases(
    [{ expression: 'parallel' }, { expression: 'on Christmas Day' }, { expression: 'catch the flu' }],
    [{ word: 'in the long run' }, { word: 'flute' }]
  );
  assert.deepEqual(phrases, ['on christmas day', 'catch the flu', 'in the long run']);
});

test('v22.14.0: applyReadingChunkHighlights & clearReadingChunkHighlights degrade cleanly without DOM and clear CSS.highlights', () => {
  const deleted = [];
  const mockCss = {
    highlights: {
      delete(name) { deleted.push(name); },
      set() {}
    }
  };
  const fakeContainer = {
    querySelectorAll() {
      return [{ textContent: 'However, we must take into account the cost. Therefore, we shed light on it.' }];
    }
  };
  const res = applyReadingChunkHighlights(fakeContainer, { enabled: true, cssObj: mockCss });
  assert.equal(res.chunksSpotted, 2);
  assert.equal(res.pivotsSpotted, 2);

  const cleared = clearReadingChunkHighlights(mockCss);
  assert.equal(cleared, true);
  assert.ok(deleted.includes('yd-mwe-chunk'));
  assert.ok(deleted.includes('yd-dm-contrast'));
});

test('v22.14.0: Battle Report & Markdown preserve reading_lens_evidence cleanly', () => {
  const stats = {
    chunksSpotted: 7,
    pivotsSpotted: 5,
    byGroup: { contrast: 2, cause: 2, elaborate: 1 },
    tierCounts: { active: 3, peek: 2, clean: 4 }
  };
  const summary = summarizeReadingLensEvidence(stats);
  assert.equal(summary.chunksSpotted, 7);
  assert.equal(summary.fadeToCleanTiers.clean, 4);

  const report = buildBattleReport({
    session: { id: 's-r2', startedAt: '2026-12-29T02:00:00Z', endedAt: '2026-12-29T02:05:00Z', activeMs: 300000, mode: 'reading' },
    attempts: [],
    readingLensStats: stats
  });
  assert.equal(report.reading_lens_evidence.chunksSpotted, 7);
  const md = battleReportMarkdown(report);
  assert.match(md, /## Reading Chunk & Discourse Lens/);
  assert.match(md, /Chunks spotted: 7/);
  assert.match(md, /Fade-to-Clean gloss tiers: Active 3 · Peek 2 · Clean 4/);
});

test('v22.14.0: zero CJK in p2-reading-chunk-lens.mjs, CSS night-mode & scroll-driven parity, sw.js precache & version lock', () => {
  const eng = fs.readFileSync(new URL('../p2-reading-chunk-lens.mjs', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(/[\u4e00-\u9fff]/.test(eng), false, 'p2-reading-chunk-lens.mjs must have 0 CJK');
  assert.equal(READING_LENS_VERSION, '22.14.0');
  assert.equal(APP_VERSION, '22.21.0');
  assert.equal(pkg.version, '22.21.0');
  assert.ok(sw.includes('english-cultivation-static-v22.21.0'));
  assert.ok(sw.includes("'./p2-reading-chunk-lens.mjs'"));
  assert.ok(app.includes('22.21.0'));
  assert.ok(css.includes('::highlight(yd-mwe-chunk)'));
  assert.ok(css.includes('html[data-theme="night"] ::highlight(yd-mwe-chunk)'));
  assert.ok(css.includes('@supports (animation-timeline: scroll())'));
  assert.ok(css.includes('text-wrap: pretty'));
  assert.equal(css.includes('body[data-theme="night"]'), false);
});
