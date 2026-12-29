import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  BKT_SPOTLIGHT_VERSION,
  ARTICULATORY_PROFILES,
  deriveSkillTag,
  updateBktSkill,
  recordBktSpotlightOutcome,
  formatBktPill,
  buildBktRemediationModules,
  resolveArticulatoryProfile,
  buildArticulatoryCueSvg,
  summarizeBktSpotlightEvidence
} from '../p2-bkt-articulatory-spotlight.mjs';
import { APP_VERSION, buildBattleReport, battleReportMarkdown } from '../core.mjs';

test('v22.16.0: BKT updates mastery smoothly, triggers remediation on miss, and enforces 48h cooldown before permanent mastery', () => {
  const t0 = Date.UTC(2026, 11, 29, 4, 0, 0);
  let rec = updateBktSkill(null, false, t0);
  assert.equal(rec.status, 'needs_remediation');
  assert.ok(rec.pL < 0.60, `Expected low pL after miss, got ${rec.pL}`);

  // Drive mastery upward with consecutive correct hits
  for (let i = 0; i < 6; i += 1) {
    rec = updateBktSkill(rec, true, t0 + (i + 1) * 60000);
  }
  assert.ok(rec.pL >= 0.85, `Expected pL >= 0.85, got ${rec.pL}`);
  assert.equal(rec.status, 'cooldown', 'First threshold crossing must enter 48h spaced cooldown, not instant absorption');
  assert.ok(rec.cooldownUntilTs > t0);

  // Confirming after 48h cooldown promotes to verified mastered
  const after48h = rec.cooldownUntilTs + 1000;
  const verified = updateBktSkill(rec, true, after48h);
  assert.equal(verified.status, 'mastered');
  assert.equal(formatBktPill(verified).tone, 'good');
});

test('v22.16.0: auto-remediation synthesizer creates Stream A zero-strikethrough slots for struggling phonics tags', () => {
  const t0 = Date.UTC(2026, 11, 29, 4, 0, 0);
  let store = recordBktSpotlightOutcome({}, 'phonics:v-w', false, t0);
  store = recordBktSpotlightOutcome(store, 'phonics:silent-b', false, t0);

  const slots = buildBktRemediationModules(store, [], 2);
  assert.equal(slots.length, 2);
  assert.equal(slots[0].badgeLabel, 'BKT REMEDIATION');
  assert.ok(slots[0].sideBySideSurgery?.upgraded, 'Remediation slot must carry side-by-side contrast');

  // Deduplication: if phonics:v-w is already present in pack, do not duplicate
  const deduped = buildBktRemediationModules(store, [{ title: 'vomit /v/ contrast', category: 'phonics' }], 2);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].skillTag, 'phonics:silent-b');
});

test('v22.16.0: all 5 US English articulatory profiles resolve and render accessible inline vocal-tract SVG', () => {
  const samples = [
    ['vomit', 'v-w'],
    ['mitigate', 'short-i-long-ee'],
    ['lamb', 'silent-b'],
    ['shovel', 'dark-l'],
    ['think', 'th-s']
  ];
  assert.equal(Object.keys(ARTICULATORY_PROFILES).length, 5);
  for (const [word, expectedId] of samples) {
    const prof = resolveArticulatoryProfile({ title: word });
    assert.ok(prof, `Expected profile match for ${word}`);
    assert.equal(prof.id, expectedId);
    assert.equal(deriveSkillTag({ title: word }), `phonics:${expectedId}`);
    const svg = buildArticulatoryCueSvg(prof);
    assert.ok(svg.startsWith('<svg ') && svg.includes('role="img"') && svg.includes('var(--yd-artic-accent'));
  }
});

test('v22.16.0: Battle Report & Markdown include Focus Spotlight BKT Mastery evidence', () => {
  const t0 = Date.UTC(2026, 11, 29, 4, 0, 0);
  let store = recordBktSpotlightOutcome({}, 'phonics:dark-l', false, t0);
  store = recordBktSpotlightOutcome(store, 'phonics:v-w', true, t0);
  const report = buildBattleReport({
    session: { id: 'sess_bkt_1', mode: 'journey', startedAt: '2026-12-29T04:00:00Z', endedAt: '2026-12-29T04:20:00Z', activeMs: 1200000 },
    attempts: [],
    items: [],
    bktMastery: store,
    appVersion: APP_VERSION
  });

  assert.ok(report.bkt_spotlight_evidence);
  assert.equal(report.bkt_spotlight_evidence.trackedSkills, 2);
  assert.equal(report.bkt_spotlight_evidence.remediationCount, 1);
  const md = battleReportMarkdown(report);
  assert.ok(md.includes('## Focus Spotlight BKT Mastery'));
  assert.ok(md.includes('phonics:dark-l'));
});

test('v22.16.0: 500-iteration seeded PRNG fuzz harness proves BKT invariants stay finite & bounded', () => {
  let seed = 2026122904;
  const nextRand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let rec = null;
  let ts = Date.UTC(2026, 11, 29, 0, 0, 0);
  for (let i = 0; i < 500; i += 1) {
    const ok = nextRand() > 0.38;
    ts += Math.floor(nextRand() * 72) * 3600 * 1000;
    rec = updateBktSkill(rec, ok, ts, {
      pG: nextRand() * 0.8,
      pS: nextRand() * 0.8
    });
    assert.ok(Number.isFinite(rec.pL) && rec.pL >= 0.01 && rec.pL <= 0.985, `Out-of-bounds pL at iter ${i}`);
    assert.ok(['active', 'needs_remediation', 'cooldown', 'mastered'].includes(rec.status));
  }
  assert.equal(summarizeBktSpotlightEvidence({}), null);
});

test('v22.16.0: zero CJK, Day/Night CSS parity, interpolate-size, sw.js precache & version lock', () => {
  const eng = fs.readFileSync(new URL('../p2-bkt-articulatory-spotlight.mjs', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(/[\u4e00-\u9fff]/.test(eng), false, 'p2-bkt-articulatory-spotlight.mjs must have 0 CJK');
  assert.equal(BKT_SPOTLIGHT_VERSION, '22.16.0');
  assert.equal(APP_VERSION, '22.22.2');
  assert.equal(pkg.version, '22.22.2');
  assert.ok(sw.includes('english-cultivation-static-v22.22.2'));
  assert.ok(sw.includes("'./p2-bkt-articulatory-spotlight.mjs'"));
  assert.ok(app.includes('./p2-bkt-articulatory-spotlight.mjs'));
  assert.ok(app.includes('22.22.2'));
  assert.ok(css.includes('.yd-artic-drawer'));
  assert.ok(css.includes('html[data-theme="night"] .yd-artic-drawer'));
  assert.ok(css.includes('interpolate-size: allow-keywords'));
  assert.equal(css.includes('body[data-theme="night"]'), false);
});
