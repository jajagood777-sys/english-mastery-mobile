import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');

test('v22.40.0 Pocket Radio playUrlOnRadioAudio restores audio.onloadedmetadata in finish() to prevent closure-chain leak', () => {
  assert.ok(appJs.includes('audio.onloadedmetadata = prevLoadedMeta || null;'), 'finish() must restore audio.onloadedmetadata');
  const countDecl = (appJs.match(/const prevLoadedMeta = audio\.onloadedmetadata;/g) || []).length;
  assert.equal(countDecl, 1, 'prevLoadedMeta should be captured once per playUrlOnRadioAudio call');
});

test('v22.40.0 Comic Theater revokes stale pack ObjectURLs and shows graceful offline fallback when artwork is missing', () => {
  assert.ok(appJs.includes('URL.revokeObjectURL(comicTheaterImageUrlCache[k])'), 'stale pack comic ObjectURLs must be revoked');
  assert.ok(appJs.includes('comic-missing-fallback'), 'Comic Theater must render graceful fallback when artwork blob is missing');
});

test('v22.40.0 Focus Spotlight adds Previous navigation, step dots, and clear Quick Check lock hint', () => {
  assert.ok(appJs.includes("div('yd-flex-dots')"), 'Focus Spotlight must render step progress dots for multi-module packs');
  assert.ok(appJs.includes("btn('← Previous'"), 'Focus Spotlight must allow navigating back to previous spotlight card');
  assert.ok(appJs.includes('Answer the Quick Check above to continue.'), 'Disabled Next button must display clear hint');
  assert.ok(stylesCss.includes('html[data-theme="night"] .yd-flex-dot.is-current'), 'Spotlight dots must support manual night mode');
});

test('v22.40.0 Transfer Challenge dispatches input event on Starter/I-R-E insert, notifies non-empty I-R-E tap, and adds uncapped Pause & Save', () => {
  assert.ok(appJs.includes("div('yd-vocab-burst-strip yd-transfer-burst-strip')"), 'Transfer Challenge must expose uncapped burst strip + Pause & Save');
  assert.ok(appJs.includes("input.dispatchEvent(new Event('input',{bubbles:true}))"), 'Programmatic Starter/I-R-E frame insertion must trigger input event for live word counter');
  assert.ok(appJs.includes('Clear your current draft first to insert the 3-slot frame.'), 'Non-empty draft tap on I-R-E button must provide clear feedback');
});
