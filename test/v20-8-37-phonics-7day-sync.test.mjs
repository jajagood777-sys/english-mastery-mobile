import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PHONICS_7DAY_NOTEBOOK_URL,
  PHONICS_7DAY_PLAN,
  loadPhonics7DayState,
  togglePhonics7DayDone,
  summarizePhonics7Day
} from '../p1-phonics-7day-sync.mjs';

function makeMemStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v))
  };
}

test('v20.8.54: 7-day Phonics plan has 7 days and 9 verified YouTube videos', () => {
  assert.equal(PHONICS_7DAY_PLAN.length, 7);
  assert.match(PHONICS_7DAY_NOTEBOOK_URL, /^https:\/\/notebook\.google\.com\/notebook\//);
  const allUrls = PHONICS_7DAY_PLAN.flatMap(d => d.videos.map(v => v.url));
  assert.equal(allUrls.length, 11);
  for (const url of allUrls) {
    assert.match(url, /^https:\/\/www\.youtube\.com\/watch\?v=/);
  }
});

test('v20.8.54: togglePhonics7DayDone persists progress and advances nextDay', () => {
  const storage = makeMemStorage();
  let st = loadPhonics7DayState(storage);
  assert.equal(summarizePhonics7Day(st).doneCount, 0);
  assert.equal(summarizePhonics7Day(st).nextDay.day, 1);

  st = togglePhonics7DayDone('phonics-7d-d1', storage);
  assert.equal(summarizePhonics7Day(st).doneCount, 1);
  assert.equal(summarizePhonics7Day(st).nextDay.day, 2);

  st = togglePhonics7DayDone('phonics-7d-d1', storage);
  assert.equal(summarizePhonics7Day(st).doneCount, 0);
  assert.equal(summarizePhonics7Day(st).nextDay.day, 1);
});

test('v20.8.54: wired in app.js, sw.js, core.mjs, and package.json', () => {
  const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const coreJs = fs.readFileSync(new URL('../core.mjs', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(pkg.version, '20.8.54');
  assert.match(coreJs, /APP_VERSION\s*=\s*'20\.8\.54'/);
  assert.match(swJs, /english-cultivation-static-v20\.8\.54/);
  assert.match(swJs, /\.\/p1-phonics-7day-sync\.mjs/);
  assert.match(appJs, /import\s*\{[^}]*createPhonics7DaySyncCard[^}]*\}\s*from\s*'\.\/p1-phonics-7day-sync\.mjs'/);
  assert.match(appJs, /createPhonics7DaySyncCard\(/);
});
