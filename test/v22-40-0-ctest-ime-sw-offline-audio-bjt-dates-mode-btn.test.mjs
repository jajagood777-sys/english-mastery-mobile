import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const sabMjs = fs.readFileSync(path.join(rootDir, 'p2-stream-ab-fusion.mjs'), 'utf8');
const swJs = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');
const appJs = fs.readFileSync(path.join(rootDir, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');

test('v22.48.0: Stream A/B C-Test input sets iOS autocorrect="off" and guards keydown against IME composition', () => {
  assert.match(sabMjs, /inp\.autocorrect = 'off';\s*inp\.setAttribute\('autocorrect', 'off'\);/);
  assert.match(sabMjs, /inp\.addEventListener\('keydown', \(e\) => \{ if \(e\.isComposing \|\| e\.keyCode === 229\) return;/);
});

test('v22.48.0: sw.js guards zero-byte Range requests (416) and catches offline uncached audio fetch errors cleanly', () => {
  assert.match(swJs, /if\(!cached\)return fetch\(event\.request\)\.catch\(\(\)=>Response\.error\(\)\);/);
  assert.match(swJs, /if\(total<=0\)\{\s*return new Response\(null,\{status: 416,/);
  assert.match(swJs, /try\{response=await fetch\(event\.request\);\}catch\{return Response\.error\(\);\}/);
});

test('v22.48.0: all en-GB toLocaleDateString calls in app.js explicitly enforce Asia/Shanghai timezone', () => {
  const unguarded = appJs.match(/toLocaleDateString\('en-GB',\{day:'numeric',month:'short',year:'numeric'\}\)/g) || [];
  assert.equal(unguarded.length, 0);
  const bjt = appJs.match(/toLocaleDateString\('en-GB',\{day:'numeric',month:'short',year:'numeric',timeZone:'Asia\/Shanghai'\}\)/g) || [];
  assert.ok(bjt.length >= 5);
});

test('v22.48.0: Home mode cards set explicit type="button" and C-Test input prevents iOS Safari auto-zoom (16px + 44px height)', () => {
  assert.match(appJs, /const b=el\('button','','mode-card feature-card'\);b\.type='button';/);
  assert.match(appJs, /const commute=el\('button','','mode-card feature-card'\);commute\.type='button';/);
  assert.match(appJs, /const mvdBtn=el\('button','','mode-card feature-card'\);mvdBtn\.type='button';/);
  assert.match(appJs, /const difficult=el\('button','','mode-card feature-card'\);difficult\.type='button';/);
  assert.match(stylesCss, /\.stream-ab-ctest-input\{[^}]*min-height:44px;[^}]*font-size:16px\}/);
  assert.match(stylesCss, /\.stream-ab-ctest-row \.btn\{min-height:44px\}/);
});
