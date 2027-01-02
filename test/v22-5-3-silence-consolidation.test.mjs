import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CONSOLIDATION_SILENCE_DEFAULT_MS,
  CONSOLIDATION_BATCH_SIZE,
  isConsolidationEligibleTrack,
  shouldTriggerSilenceConsolidation,
  formatConsolidationRemaining,
  createGentleChime528HzWavDataUri,
} from '../p1-music-player-engine.mjs';

test('v22.59.2 consolidation triggers every 12 tracks (10-15 band) and never on 0', () => {
  assert.equal(CONSOLIDATION_SILENCE_DEFAULT_MS, 90000);
  assert.ok(CONSOLIDATION_BATCH_SIZE >= 10 && CONSOLIDATION_BATCH_SIZE <= 15);
  assert.equal(shouldTriggerSilenceConsolidation(0), false);
  assert.equal(shouldTriggerSilenceConsolidation(11), false);
  assert.equal(shouldTriggerSilenceConsolidation(12), true);
  assert.equal(shouldTriggerSilenceConsolidation(24), true);
  assert.equal(shouldTriggerSilenceConsolidation(10, { batchSize: 10 }), true);
});

test('v22.59.2 isConsolidationEligibleTrack includes T0 leech/phonics tracks and excludes podcasts', () => {
  assert.equal(isConsolidationEligibleTrack({ priorityTier: 'T0_LEECH_RESCUE', text: 'whisker' }), true);
  assert.equal(isConsolidationEligibleTrack({ category: 'phonics', text: 'gauge' }), true);
  assert.equal(isConsolidationEligibleTrack({ isPodcast: true, text: 'episode' }), false);
  assert.equal(isConsolidationEligibleTrack(null), false);
});

test('v22.59.2 formatConsolidationRemaining formats countdown cleanly', () => {
  assert.equal(formatConsolidationRemaining(90000), '1:30');
  assert.equal(formatConsolidationRemaining(45000), '0:45');
  assert.equal(formatConsolidationRemaining(0), '0:00');
});

test('v22.59.2 createGentleChime528HzWavDataUri generates valid offline RIFF/WAVE PCM audio', () => {
  const uri = createGentleChime528HzWavDataUri();
  assert.ok(uri.startsWith('data:audio/wav;base64,'));
  const raw = Buffer.from(uri.slice('data:audio/wav;base64,'.length), 'base64');
  assert.equal(raw.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(raw.subarray(8, 12).toString('ascii'), 'WAVE');
  assert.ok(raw.length > 4000);
});

test('v22.59.2 styles.css & app.js wire 4s warm breathing glow and one-tap cancel with zero new controls', () => {
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(css.includes('@keyframes ydWarmBreath4s'));
  assert.ok(css.includes('ydWarmBreath4s 4s ease-in-out infinite'));
  assert.ok(css.includes('.is-silence-consolidation'));
  assert.ok(app.includes('shouldTriggerSilenceConsolidation'));
  assert.ok(app.includes('playGentle528HzChime'));
  assert.ok(app.includes('clearRadioSilenceConsolidation()'));
});

test('v22.59.2 version parity across package.json, sw.js, app.js, core.mjs', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const core = fs.readFileSync(new URL('../core.mjs', import.meta.url), 'utf8');
  assert.equal(pkg.version, '22.59.2');
  assert.ok(sw.includes('22.59.2'));
  assert.ok(app.includes('22.59.2'));
  assert.ok(core.includes('22.59.2'));
});
