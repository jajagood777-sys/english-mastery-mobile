import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  CAF_RADAR_VERSION,
  computeMtld,
  tokenizeEnglishWords,
  analyzeOutputCaf,
  buildCafRadarSvg,
  summarizeCafRadarEvidence
} from '../p2-output-caf-radar.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

test('v22.15.0: analyzeOutputCaf distinguishes repetitive Band 6 prose from complex Band 7.5+ academic prose', () => {
  const basicDraft = 'People like cars. Cars are fast. People buy many cars. Cars make air bad. People should use buses. Buses are good for air. People need good buses.';
  const band75Draft = 'Although private vehicles offer undeniable convenience, rapid urbanization has demonstrated that excessive car dependency accelerates environmental degradation. Consequently, municipal governments should prioritize sustainable transit investment; moreover, targeted congestion pricing can incentivize commuters to adopt public transportation without undermining economic productivity.';

  const low = analyzeOutputCaf(basicDraft);
  const high = analyzeOutputCaf(band75Draft);

  assert.equal(low.version, '22.15.0');
  assert.ok(high.mtld > low.mtld, `Expected Band 7.5+ MTLD (${high.mtld}) > basic (${low.mtld})`);
  assert.ok(high.subordinationRatio > low.subordinationRatio, 'Expected higher subordination ratio');
  assert.ok(high.nominalizationPct > low.nominalizationPct, 'Expected higher nominalization rate');
  assert.ok(high.connectorCount >= 3, 'Expected multi-bucket academic connectors');
  assert.ok(high.activeBucketCount >= 2, 'Expected >= 2 connector buckets');
  assert.ok(high.compositeScore > low.compositeScore + 20, `Expected composite gap (${high.compositeScore} vs ${low.compositeScore})`);
  assert.ok(low.suggestions.length >= 1, 'Basic draft should surface actionable upgrade cues');
});

test('v22.15.0: connector scanner guards against "not yet" false positives and buildCafRadarSvg outputs accessible inline SVG', () => {
  const text = 'The policy has not yet achieved its goal, and students remain unsure about the deadline.';
  const res = analyzeOutputCaf(text);
  assert.equal(res.connectorBuckets.contrastive, 0, '"not yet" must not count as a contrastive connector');

  const svg = buildCafRadarSvg(res);
  assert.ok(svg.startsWith('<svg '), 'Must return valid SVG element');
  assert.ok(svg.includes('role="img"') && svg.includes('aria-label="CAF radar:'), 'SVG must be accessible');
  assert.ok(svg.includes('var(--yd-caf-stroke'), 'SVG must support Day/Night CSS custom properties');
});

test('v22.15.0: Battle Report & Markdown automatically summarize Active Output CAF evidence from transfer and retelling prose', () => {
  const report = buildBattleReport({
    session: { id: 'sess_caf_1', mode: 'journey', startedAt: '2026-12-29T03:00:00Z', endedAt: '2026-12-29T03:20:00Z', activeMs: 1200000 },
    attempts: [],
    items: [],
    transferAttempts: [
      {
        id: 'tr_1',
        taskType: 'writing',
        firstAnswer: 'Although remote education expands accessibility, face-to-face collaboration remains essential for sustained engagement; therefore, hybrid models represent a pragmatic solution.'
      }
    ],
    appVersion: APP_VERSION
  });

  assert.ok(report.caf_radar_evidence, 'Battle Report should include caf_radar_evidence');
  assert.equal(report.caf_radar_evidence.sampleCount, 1);
  assert.ok(report.caf_radar_evidence.avgMtld > 40);
  assert.ok(report.caf_radar_evidence.bucketsUsed.contrastive >= 1);
  assert.ok(report.caf_radar_evidence.bucketsUsed.causal >= 1);

  const md = battleReportMarkdown(report);
  assert.ok(md.includes('## Active Output CAF & Cohesion Radar'), 'Markdown report must include CAF section');
  assert.ok(md.includes('MTLD'), 'Markdown report must display MTLD');
});

test('v22.15.0: deterministic seeded PRNG fuzz harness (500 iterations) guarantees finite CAF invariants and zero throws', () => {
  let seed = 20261229;
  const nextRand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const vocab = [
    'however', 'therefore', 'although', 'moreover', 'finally', 'urbanization', 'sustainability',
    'policy', 'students', 'research', 'demonstrate', 'that', 'which', 'because', 'innovation',
    'not', 'yet', 'growth', 'decision', 'system', 'public', 'transit', 'education', 'society'
  ];
  const punct = [' ', ' ', ' ', ' ', ', ', '; ', '. '];

  for (let iter = 0; iter < 500; iter += 1) {
    const len = Math.floor(nextRand() * 65);
    let text = '';
    for (let j = 0; j < len; j += 1) {
      const w = vocab[Math.floor(nextRand() * vocab.length)];
      const p = punct[Math.floor(nextRand() * punct.length)];
      text += w + p;
    }
    const out = analyzeOutputCaf(text);
    assert.ok(Number.isFinite(out.mtld) && out.mtld >= 0, `Seed ${seed} iter ${iter}: invalid mtld`);
    assert.ok(Number.isFinite(out.mlt) && out.mlt >= 0, `Seed ${seed} iter ${iter}: invalid mlt`);
    assert.ok(Number.isFinite(out.subordinationRatio) && out.subordinationRatio >= 0);
    assert.ok(Number.isFinite(out.nominalizationPct) && out.nominalizationPct >= 0 && out.nominalizationPct <= 100);
    assert.ok(out.compositeScore >= 0 && out.compositeScore <= 100);
    for (const val of Object.values(out.scores)) {
      assert.ok(Number.isFinite(val) && val >= 0 && val <= 100);
    }
  }
  assert.equal(tokenizeEnglishWords("can't won't it's").length, 3);
  assert.equal(computeMtld([]), 0);
  assert.equal(summarizeCafRadarEvidence(['too short']), null);
});

test('v22.15.0: zero CJK in p2-output-caf-radar.mjs, WCAG 2.2 AA layout floor, night-mode parity, sw.js precache & version lock', () => {
  const eng = fs.readFileSync(new URL('../p2-output-caf-radar.mjs', import.meta.url), 'utf8');
  const polish = fs.readFileSync(new URL('../p1-writing-reading-polish.mjs', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(/[\u4e00-\u9fff]/.test(eng), false, 'p2-output-caf-radar.mjs must have 0 CJK');
  assert.equal(CAF_RADAR_VERSION, '22.15.0');
  assert.equal(APP_VERSION, '22.48.0');
  assert.equal(pkg.version, '22.48.0');
  assert.ok(polish.includes('./p2-output-caf-radar.mjs'), 'p1-writing-reading-polish.mjs must wire CAF radar');
  assert.ok(sw.includes('english-cultivation-static-v22.48.0'));
  assert.ok(sw.includes("'./p2-output-caf-radar.mjs'"));
  assert.ok(app.includes('22.48.0'));
  assert.ok(css.includes('.yd-caf-radar-card'));
  assert.ok(css.includes('html[data-theme="night"] .yd-caf-radar-card'));
  assert.ok(css.includes('scroll-padding-bottom'));
  assert.equal(css.includes('body[data-theme="night"]'), false);
});
