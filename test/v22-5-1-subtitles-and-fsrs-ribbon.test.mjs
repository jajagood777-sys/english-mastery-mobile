import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  formatFsrsIntervalHint,
  computeStabilityRibbonToken,
  previewKvnFsrsIntervals,
  FSRS_SKILL_PRESETS,
} from '../fsrs-engine.mjs';

test('v22.48.0 formatFsrsIntervalHint formats sub-day, days, and months cleanly', () => {
  assert.equal(formatFsrsIntervalHint(0), '<1d');
  assert.equal(formatFsrsIntervalHint(0.5), '<1d');
  assert.equal(formatFsrsIntervalHint(1), '1d');
  assert.equal(formatFsrsIntervalHint(4.2), '4d');
  assert.equal(formatFsrsIntervalHint(18), '18d');
  assert.equal(formatFsrsIntervalHint(60), '2mo');
  assert.equal(formatFsrsIntervalHint(75), '2.5mo');
});

test('v22.48.0 computeStabilityRibbonToken maps amber -> gold -> teal -> graduated jade', () => {
  const low = computeStabilityRibbonToken({ s: 2 });
  assert.equal(low.tier, 'low');
  assert.equal(low.color, '#d97706');
  assert.ok(low.pct >= 12 && low.pct <= 34);

  const mid = computeStabilityRibbonToken({ s: 12 });
  assert.equal(mid.tier, 'mid');
  assert.equal(mid.color, '#ca8a04');

  const high = computeStabilityRibbonToken({ s: 35 });
  assert.equal(high.tier, 'high');
  assert.equal(high.color, '#0d9488');

  const grad = computeStabilityRibbonToken({ s: 64 });
  assert.equal(grad.tier, 'graduated');
  assert.equal(grad.color, '#059669');
  assert.equal(grad.pct, 100);
});

test('v22.48.0 previewKvnFsrsIntervals returns non-mutating ordered K >= V >= N previews', () => {
  const card = { s: 8, d: 5, reps: 3, lapses: 0, state: 'review', lastReviewMs: Date.now() - 8 * 86400000 };
  const snapshotBefore = JSON.stringify(card);
  const res = previewKvnFsrsIntervals(card, { ...FSRS_SKILL_PRESETS.vocab, nowMs: Date.now(), cardKey: 'clarity' });
  assert.equal(JSON.stringify(card), snapshotBefore);
  assert.ok(res.K && res.V && res.N);
  assert.ok(res.K.days >= res.V.days);
  assert.ok(res.V.days >= res.N.days);
  assert.match(res.K.label, /^(\<1d|\d+d|\d+(\.\d+)?mo)$/);
});

test('v22.48.0 styles.css enforces Synced Subtitles spotlight (0.38 dim, 2px left hairline, iOS bottom safe pad) and 2px FSRS ribbon', () => {
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.radio-sub-line\s*\{[^}]*opacity:\s*0\.38;/s);
  assert.match(css, /\.radio-sub-line\.is-active\s*\{[^}]*border-left:\s*2px solid var\(--accent/s);
  assert.match(css, /\.radio-subtitle-list\s*\{[^}]*scroll-padding-bottom:\s*calc\(64px \+ env\(safe-area-inset-bottom/s);
  assert.match(css, /\.has-fsrs-stability-ribbon::before\s*\{[^}]*height:\s*2px;/s);
  assert.match(css, /\.self-btn \.fsrs-interval-sub\s*\{[^}]*font-size:\s*11px;/s);
});

test('v22.48.0 app.js wires in-place FSRS interval sub-labels, stability ribbon, and container-scoped subtitle centering with zero new controls', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(app.includes('previewKvnFsrsIntervals'));
  assert.ok(app.includes('computeStabilityRibbonToken'));
  assert.ok(app.includes('has-fsrs-stability-ribbon'));
  assert.ok(app.includes('fsrs-interval-sub'));
  assert.ok(app.includes('listEl.scrollTo({ top: targetTop, behavior: "smooth" })') || app.includes('listEl.scrollTo({ top: targetTop, behavior: preferredScrollBehavior() })'));
});

test('v22.48.0 version lock parity across package.json, sw.js, app.js, core.mjs', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const core = fs.readFileSync(new URL('../core.mjs', import.meta.url), 'utf8');
  assert.equal(pkg.version, '22.48.0');
  assert.ok(sw.includes('22.48.0'));
  assert.ok(app.includes('22.48.0'));
  assert.ok(core.includes('22.48.0'));
});
