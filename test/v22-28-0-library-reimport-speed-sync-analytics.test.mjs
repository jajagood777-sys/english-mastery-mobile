import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('v22.31.0: version bumped to 22.31.0 across package.json, core.mjs, and sw.js', () => {
  const coreMjs = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
  const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.equal(pkg.version, '22.31.0');
  assert.match(coreMjs, /APP_VERSION\s*=\s*['"]22\.31\.0['"]/);
  assert.match(swJs, /22\.31\.0/);
});

test('v22.31.0 Fix #1: inputFile and inputBackupFile reset x.value in finally so re-importing same filename works', () => {
  const inputFileBlock = appJs.match(/function inputFile\([\s\S]*?return x;\}/);
  assert.ok(inputFileBlock, 'inputFile function must exist');
  assert.match(inputFileBlock[0], /finally\s*\{\s*x\.value\s*=\s*''\s*;\s*\}/, 'inputFile must clear x.value in finally');

  const inputBackupBlock = appJs.match(/function inputBackupFile\([\s\S]*?return x;\n\}/);
  assert.ok(inputBackupBlock, 'inputBackupFile function must exist');
  assert.match(inputBackupBlock[0], /finally\s*\{\s*x\.value\s*=\s*''\s*;\s*\}/, 'inputBackupFile must clear x.value in finally');
});

test('v22.31.0 Fix #2: Settings speechRate select includes 0.85 and 1.15 to stay synced with Listening Studio', () => {
  const settingsBlock = appJs.match(/function buildSettingsPanel\(\)[\s\S]*?return dataBox;\}/);
  assert.ok(settingsBlock, 'buildSettingsPanel must exist');
  assert.match(settingsBlock[0], /\[\.85,\s*"Steady \(0\.85×\)"\]/, 'Settings must include 0.85x option');
  assert.match(settingsBlock[0], /\[1\.15,\s*"Brisk \(1\.15×\)"\]/, 'Settings must include 1.15x option');
});

test('v22.31.0 Fix #3: zero zh-CN locale calls and no Chinese join separators in Library/Dialogs/Analytics', () => {
  assert.doesNotMatch(appJs, /toLocale(?:Date|Time)?String\(\s*['"]zh-CN['"]\s*\)/, 'app.js should not use zh-CN locale in English UI');
  assert.doesNotMatch(appJs, /\.join\(\s*['"]、['"]\s*\)/, 'tags should join with English comma');
  assert.doesNotMatch(appJs, /\.join\(\s*['"]；['"]\s*\)/, 'errors should join with English semicolon');
  assert.doesNotMatch(appJs, /\.join\(\s*['"] ｜ ['"]\s*\)/, 'analytics issues should join with middle dot');
});

test('v22.31.0 UX #4: Library pagination (Show N More) & human-readable formatActiveDuration in Mastery Analytics', () => {
  assert.match(appJs, /let libraryVisibleLimit\s*=\s*50;/, 'libraryVisibleLimit state must be initialized to 50');
  assert.match(appJs, /yd-lib-load-more/, 'Library must render Show More pagination button');
  assert.match(appJs, /libraryVisibleLimit\s*\+=\s*50/, 'Clicking Show More must increment libraryVisibleLimit by 50');
  assert.match(stylesCss, /\.yd-lib-pager\b/, 'styles.css must style .yd-lib-pager');
  assert.match(stylesCss, /html\[data-theme="night"\]\s*\.yd-lib-pager/, 'styles.css must include night-mode rule for .yd-lib-pager');

  assert.match(appJs, /function formatActiveDuration\(totalSeconds\)/, 'formatActiveDuration helper must exist');
  assert.match(appJs, /Last 7d: \$\{formatActiveDuration\(analytics\.windows\.days7\.activeSeconds\)\}/, '7d activity must use formatActiveDuration');
  assert.match(appJs, /Last 30d: \$\{formatActiveDuration\(analytics\.windows\.days30\.activeSeconds\)\}/, '30d activity must use formatActiveDuration');

  // Functional check of formatActiveDuration
  const fnMatch = appJs.match(/function formatActiveDuration\(totalSeconds\)\{[^\n]+\}/);
  assert.ok(fnMatch, 'formatActiveDuration body must match');
  const formatActiveDuration = new Function(`${fnMatch[0]}; return formatActiveDuration;`)();
  assert.equal(formatActiveDuration(0), '0s');
  assert.equal(formatActiveDuration(45), '45s');
  assert.equal(formatActiveDuration(120), '2m');
  assert.equal(formatActiveDuration(150), '2m 30s');
  assert.equal(formatActiveDuration(3600), '1h');
  assert.equal(formatActiveDuration(4320), '1h 12m');
});
