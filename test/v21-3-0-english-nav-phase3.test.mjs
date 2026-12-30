import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildHomeResumeBanner } from '../ux-100.mjs';
import { SESSION_PACING_MODES } from '../pipeline-mastery.mjs';
import { buildHomeHealthFooterText } from '../p1-sentence-transfer-finish.mjs';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const flagship = fs.readFileSync(new URL('../p2-flagship-v21.mjs', import.meta.url), 'utf8');

test('v22.33.0 version & service worker bumped cleanly', () => {
  assert.equal(pkg.version, '22.33.0');
  assert.match(sw, /english-cultivation-static-v22\.33\.0/);
});

test('v22.33.0 index.html navigation, footer, and theme aria-label are English', () => {
  assert.match(html, /aria-label="Main Navigation"/);
  assert.match(html, /English-first · Stored locally/);
  assert.match(html, /aria-label="Toggle light\/dark theme"/);
});

test('v22.33.0 Home hero, actions, rings, pacing, warm-up, and mode cards are English', () => {
  for (const phrase of [
    "Turn today's friction into real fluency.",
    "statistic('Due Review'",
    "statistic('New Items'",
    "statistic('Active Study'",
    "🎧 Pocket Radio",
    "📄 Paper Companion",
    "Import Today's Pack",
    "🚇 Start Silent Parts",
    "Free Practice & More Modes",
    "5-Min Commute Sprint",
    "Busy-Day 5-Word MVD",
    "⋯ More Tools & Paper Bridge",
    "View Progress",
    "Open Reports",
    "DAILY OVERVIEW",
    "DAILY JOURNEY · ONE FLOW",
    "⚡ ADAPTIVE PACING",
    "🌅 60s WARM-UP · SLEEP RECONSOLIDATION",
    "Quick Resume & Time Slices",
    "ONE-FLOW JOURNEY",
  ]) {
    assert.ok(app.includes(phrase), `Expected Home/Nav English phrase in app.js: ${phrase}`);
  }
  assert.ok(flagship.includes("cls: 'is-rev'") && flagship.includes("label: 'Review'"));
  assert.ok(flagship.includes("cls: 'is-in'") && flagship.includes("label: 'Input'"));
  assert.ok(flagship.includes("cls: 'is-out'") && flagship.includes("label: 'Output'"));
  assert.equal(SESSION_PACING_MODES[0].label, '⚡ 10-Min Essential');
  assert.equal(SESSION_PACING_MODES[1].label, '🔥 25-Min Deep Session');
});

test('v22.33.0 buildHomeResumeBanner & health footer output crisp English', () => {
  const b = buildHomeResumeBanner({
    dailyPack: { packId: 'p1', readings: [{ id: 'r1' }] },
    dailyJourney: { packId: 'p1', steps: ['reading'], index: 0, readingDoneIds: [] },
    deferredSpeaking: [{ status: 'deferred_speaking' }],
    myAudioTracks: [{ id: 'a1' }],
  });
  assert.equal(b.primaryLabel, 'Resume Reading #1');
  assert.match(b.envSummary, /Silent-ready: Reading/);
  assert.match(b.deferredSummary, /1 speaking retell queued/);
  const footer = buildHomeHealthFooterText({ appVersion: '22.33.0', itemCount: 42, streamACount: 3 });
  assert.match(footer, /YanDao v22\.33\.0 · Local backup active · 42 items · Stream A: 3/);
});
