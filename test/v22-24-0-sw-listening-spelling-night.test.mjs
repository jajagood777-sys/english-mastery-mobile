import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');

test('v22.31.0 SW offline precache includes audio-tasks.mjs imported by radio.mjs', () => {
  assert.ok(swJs.includes("'./audio-tasks.mjs'"), 'sw.js ASSETS must include ./audio-tasks.mjs for offline radio boot');
});

test('v22.31.0 SW Range handler supports RFC 7233 suffix byte-ranges (bytes=-N) and rejects malformed empty range', () => {
  assert.ok(swJs.includes('/^bytes=(\\d*)-(\\d*)$/i.exec(rangeHeader.trim())'), 'sw.js must validate strict Range header syntax');
  assert.ok(swJs.includes('if(!m||(!m[1]&&!m[2]))'), 'sw.js must reject empty bytes=- range with 416');
  assert.ok(swJs.includes('start=Math.max(0,total-suffix)'), 'sw.js must compute suffix range from end of blob');
});

test('v22.31.0 Listening Studio synchronizes Show/Hide Script toggle with shadow step and exposes 1-tap playback speed pills', () => {
  assert.ok(appJs.includes("text.hidden=(curStep !== 'shadow')"), 'text.hidden must initialize synchronized with shadow step');
  assert.ok(appJs.includes("scriptToggleBtn.textContent=text.hidden?'Show Script':'Hide Script'"), 'scriptToggleBtn must toggle consistently between Show Script and Hide Script');
  assert.ok(appJs.includes("div('yd-listening-speed-row')"), 'Listening Studio must render 1-tap playback speed strip');
  assert.ok(appJs.includes('[0.75,0.85,1.0,1.15]'), 'Listening Studio speed strip must offer 0.75x/0.85x/1.0x/1.15x');
});

test('v22.31.0 Spelling Forge blind dictation unblurs on correction review, supports mobile tap-to-peek, and adds uncapped 10-item burst + Pause & Save', () => {
  assert.ok(appJs.includes('if(audioOnlyOn&&!prior)'), 'Blind dictation blur must only apply before submission (!prior)');
  assert.ok(appJs.includes("node.classList.toggle('is-peeking')"), 'Blind dictation cards must support mobile tap-to-peek');
  assert.ok(appJs.includes("div('yd-vocab-burst-strip yd-spelling-burst-strip')"), 'Spelling Forge must render uncapped 10-item burst strip for >15 items');
});

test('v22.31.0 styles.css provides full html[data-theme="night"] parity for legacy dark blocks and Pocket Radio/Reading controls', () => {
  for (const sel of [
    'html[data-theme="night"] .p0-carryover-banner',
    'html[data-theme="night"] .p0-radio-pause-host',
    'html[data-theme="night"] .p1-contrast-flashcard',
    'html[data-theme="night"] .p1-hint-output',
    'html[data-theme="night"] .p1-reading-target-strip',
    'html[data-theme="night"] .radio-playlist-box',
    'html[data-theme="night"] .reading-progress-pill',
    '.p1-blind-hidden.is-peeking',
  ]) {
    assert.ok(stylesCss.includes(sel), `styles.css must include ${sel}`);
  }
});
