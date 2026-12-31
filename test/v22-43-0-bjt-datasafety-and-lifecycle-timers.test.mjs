import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

test('v22.43.0 version parity across package.json, core.mjs, app.js, and sw.js', () => {
  assert.equal(pkg.version, '22.43.0');
  assert.equal(APP_VERSION, '22.43.0');
  assert.match(appJs, /22\.43\.0/);
  assert.match(swJs, /english-cultivation-static-v22\.43\.0/);
});

test('v22.43.0 dataSafetyPanel backup and recording timestamps enforce Asia/Shanghai timezone', () => {
  const matches = appJs.match(/toLocaleString\('en-GB',\{[^}]+\}\)/g) || [];
  assert.ok(matches.length >= 2, 'expected at least 2 en-GB toLocaleString calls in app.js');
  for (const call of matches) {
    assert.match(call, /timeZone:'Asia\/Shanghai'/, `missing Asia/Shanghai in: ${call}`);
  }
});

test('v22.43.0 setPage clears radioSilenceConsolidation alongside retrieval pause countdown', () => {
  const setPageLine = appJs.split('\n').find(l => l.startsWith('function setPage(which)')) || '';
  assert.ok(setPageLine.includes('clearRetrievalPauseCountdown()'), 'setPage must call clearRetrievalPauseCountdown()');
  assert.ok(setPageLine.includes('clearRadioSilenceConsolidation()'), 'setPage must call clearRadioSilenceConsolidation()');
});

test('v22.43.0 pagehide cleans up retrieval pause countdown, radio silence consolidation, and comic plan timer', () => {
  const pagehideLine = appJs.split('\n').find(l => l.includes("pagehide-v19-resume")) || '';
  assert.ok(pagehideLine.includes('clearRetrievalPauseCountdown()'), 'pagehide must call clearRetrievalPauseCountdown()');
  assert.ok(pagehideLine.includes('clearRadioSilenceConsolidation()'), 'pagehide must call clearRadioSilenceConsolidation()');
  assert.ok(pagehideLine.includes('clearComicPlanTimer()'), 'pagehide must call clearComicPlanTimer()');
});
