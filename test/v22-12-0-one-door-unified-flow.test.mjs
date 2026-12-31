import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  APP_VERSION,
  recordsFromLearningPack,
  buildBattleReport,
  battleReportMarkdown
} from '../core.mjs';
import {
  normalizeFlexibleModules,
  summarizeFlexibleSpotlightAttempts,
  buildJourneyAudioRecapQueue
} from '../p2-flexible-spotlight.mjs';

test('v22.43.0 normalizeFlexibleModules & recordsFromLearningPack support on-demand flexible_modules', () => {
  assert.equal(APP_VERSION, '22.43.0');
  const mods = normalizeFlexibleModules([
    {
      id: 'flex-phonics-1',
      title: 'Dark L Tongue Retraction',
      category: 'phonics',
      atomic_code: 'P088',
      cue_en: 'Pull the back of the tongue slightly toward the soft palate on final -l.',
      examples: [{ text: 'feel the cool bell', note: '/fiːɫ ðə kuːɫ bɛɫ/' }],
      side_by_side_surgery: {
        original: 'fee-w (vowelized /w/)',
        upgraded: 'feel /fiːɫ/ (dark L)',
        fix_cue: 'Keep tongue back anchored; never round lips into /w/.'
      },
      quick_check: {
        prompt: 'Which ending keeps a true dark /ɫ/ without lip rounding?',
        options: ['feel -> fee-w', 'feel -> tongue back retracted'],
        answer: 'feel -> tongue back retracted',
        fix_cue: 'Avoid lip rounding on final -l.'
      }
    },
    { title: '' } // empty ignored
  ], 'pack-20261228');

  assert.equal(mods.length, 1);
  assert.equal(mods[0].badgeLabel, 'PHONICS');
  assert.equal(mods[0].atomicCode, 'P088');
  assert.equal(mods[0].sideBySideSurgery.upgraded, 'feel /fiːɫ/ (dark L)');
  assert.equal(mods[0].quickCheck.options.length, 2);

  // Pack with ONLY flexible_modules should import cleanly
  const imported = recordsFromLearningPack({
    pack_id: 'pack-flex-only',
    title: 'Flex Only Test',
    flexible_modules: [
      {
        title: 'Flap T in Connected Speech',
        category: 'pronunciation',
        cue_en: 'Tap /t/ lightly between vowels in unstressed syllables.',
        examples: ['water bottle', 'better later']
      }
    ]
  });
  assert.equal(imported.flexibleModules.length, 1);
  assert.equal(imported.pack.flexibleModules.length, 1);
  assert.equal(imported.pack.flexibleModules[0].category, 'pronunciation');
});

test('v22.43.0 summarizeFlexibleSpotlightAttempts, Battle Report & Markdown wire Spotlight misses cleanly', () => {
  const mods = normalizeFlexibleModules([
    { id: 'f1', title: 'Dark L', category: 'phonics', atomic_code: 'P088', cue_en: 'Keep lips relaxed.' },
    { id: 'f2', title: 'Although vs But', category: 'grammar', atomic_code: 'G042', cue_en: 'Never pair although + but.' }
  ], 'pack-1');

  const attempts = [
    { moduleId: 'f1', title: 'Dark L', category: 'phonics', atomicCode: 'P088', hasQuickCheck: true, quickCheckCorrect: true, selectedAnswer: 'A', expectedAnswer: 'A' },
    { moduleId: 'f2', title: 'Although vs But', category: 'grammar', atomicCode: 'G042', hasQuickCheck: true, quickCheckCorrect: false, selectedAnswer: 'Although..., but...', expectedAnswer: 'Although..., ...', fixCue: 'Drop but.' }
  ];

  const summary = summarizeFlexibleSpotlightAttempts(attempts, mods);
  assert.equal(summary.totalModules, 2);
  assert.equal(summary.completedCount, 2);
  assert.equal(summary.quickCheckTotal, 2);
  assert.equal(summary.quickCheckCorrect, 1);
  assert.deepEqual(summary.missedAtomicCodes, ['G042']);

  const report = buildBattleReport({
    session: { id: 'j1', startedAt: '2026-12-28T01:00:00Z', endedAt: '2026-12-28T01:20:00Z', activeMs: 1200000, mode: 'journey', scope: 'today', packId: 'pack-1' },
    attempts: [],
    items: [],
    flexibleSpotlightAttempts: attempts,
    flexibleModules: mods
  });
  assert.equal(report.flexible_spotlight_evidence.completedCount, 2);
  const md = battleReportMarkdown(report);
  assert.match(md, /## Focus Spotlight \(Flexible Module\)/);
  assert.match(md, /Missed Spotlight Stream A codes: G042/);
});

test('v22.43.0 buildJourneyAudioRecapQueue merges Spotlight, Stream A, and Pack Speech clips cleanly', () => {
  const recap = buildJourneyAudioRecapQueue({
    dailyPack: {
      flexibleModules: [
        { id: 'f1', badgeLabel: 'PHONICS', title: 'Dark L', audioText: 'Feel the cool bell.' }
      ],
      speechIds: ['sp1']
    },
    streamAQueue: [
      { atomicCode: 'W012', sideBySideSurgery: { upgraded: 'Although it rained, we went out.' } }
    ],
    speeches: [
      { id: 'sp1', title: 'Surgery Speech', surgery: { rows: [{ upgraded: 'This policy has significantly reduced congestion.' }] } }
    ]
  });
  assert.equal(recap.totalCount, 3);
  assert.match(recap.summaryLabel, /3 clips ready/);
});

test('v22.43.0 One-Door Home removes secondary radio/companion clutter while wiring Journey Spotlight & Audio Recap', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

  // Extract renderHome body to verify the two secondary buttons are gone from heroActions
  const homeStart = app.indexOf('function renderHome(){');
  const homeEnd = app.indexOf('const weekStrip=div(', homeStart);
  assert.ok(homeStart > 0 && homeEnd > homeStart);
  const homeHeroChunk = app.slice(homeStart, homeEnd);
  assert.ok(!homeHeroChunk.includes('radio-launch-btn'), 'Home heroActions should not render standalone Pocket Radio button');
  assert.ok(!homeHeroChunk.includes('companion-launch-btn'), 'Home heroActions should not render standalone Companion button');

  // Verify Me/More tab still exposes both tools cleanly
  assert.match(app, /launchJourneyAudioRecap/);
  assert.match(app, /function renderFlexibleSpotlightStage\(\)/);
  assert.match(app, /if\(page==='flexible'\)return renderFlexibleSpotlightStage\(\);/);
  assert.match(app, /flexible:'Focus Spotlight'/);
  assert.match(app, /🎧 Audio Recap/);
  assert.match(sw, /\.\/p2-flexible-spotlight\.mjs/);
  assert.match(sw, /english-cultivation-static-v22\.43\.0/);
});
