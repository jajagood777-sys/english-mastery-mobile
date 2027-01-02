import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

test('v22.59.2 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.59\.2/);
  assert.match(swJs, /22\.59\.2/);
});

test('v22.59.2 sw.js evicts oldest 25% audio entries on QuotaExceededError and retries put', () => {
  assert.match(swJs, /async function forceEvictOldestAudio\(cache\)/);
  assert.match(swJs, /if\(err&&err\.name==='QuotaExceededError'\)\{\s*try\{\s*await forceEvictOldestAudio\(audioCache\);\s*await audioCache\.put\(event\.request,response\.clone\(\)\);/);
  assert.equal((swJs.match(/caches\.open\(CACHE\)\.then\(c=>c\.put\(event\.request,copy\)\)\.catch\(\(\)=>\{\}\);/g) || []).length, 3);
});

test('v22.59.2 app.js provides iOS-safe copyTextReliable fallback wired to handoff, feedback, and Stream A copy', () => {
  assert.match(appJs, /async function copyTextReliable\(value\)/);
  assert.match(appJs, /ta\.setAttribute\('readonly',''\);/);
  assert.match(appJs, /await copyTextReliable\(value\);/);
  assert.match(appJs, /await copyTextReliable\(md\);/);
});

test('v22.59.2 Reading stage supports R keyboard shortcut to toggle passage audio outside inputs/overlays', () => {
  assert.match(appJs, /\(e\.key === "r" \|\| e\.key === "R"\)[\s\S]{0,140}page === "reading"[\s\S]{0,220}\.reading-play-toggle:not\(:disabled\)/);
});

test('v22.59.2 index.html includes mobile-web-app-capable and applyTheme syncs iOS status bar style + Night Mode reading icons', () => {
  assert.match(indexHtml, /<meta name="mobile-web-app-capable" content="yes">/);
  assert.match(appJs, /meta\[name="apple-mobile-web-app-status-bar-style"\][\s\S]{0,120}night\?'black-translucent':'default'/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.reading-icon-btn\.secondary/);
});
