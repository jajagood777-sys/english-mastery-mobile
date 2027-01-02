import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('v22.59.2: Paper-Companion timers pre-clear and self-clear when inactive', () => {
  assert.match(
    appJs,
    /if\s*\(companionMicroTimerId\)\s*\{\s*clearInterval\(companionMicroTimerId\);\s*companionMicroTimerId\s*=\s*null;\s*\}/,
    'companionMicroTimerId must pre-clear before setInterval'
  );
  assert.match(
    appJs,
    /if\s*\(!companionMicroTimerRunning\)\s*\{\s*clearInterval\(companionMicroTimerId\);\s*companionMicroTimerId\s*=\s*null;\s*return;\s*\}/,
    'companionMicroTimerId interval must self-clear when not running'
  );
  assert.match(
    appJs,
    /if\s*\(companionTimerId\)\s*\{\s*clearInterval\(companionTimerId\);\s*companionTimerId\s*=\s*null;\s*\}/,
    'companionTimerId must pre-clear before setInterval'
  );
  assert.match(
    appJs,
    /if\s*\(!companionTimerRunning\)\s*\{\s*clearInterval\(companionTimerId\);\s*companionTimerId\s*=\s*null;\s*return;\s*\}/,
    'companionTimerId interval must self-clear when not running'
  );
});

test('v22.59.2: Stage 5 Weak-Form Micro-Cloze supports 1-9 chip pick, Backspace undo, and Enter check', () => {
  assert.match(appJs, /setAttribute\("data-cloze-check","1"\)/, 'Check Weak Forms button must expose data-cloze-check="1"');
  assert.match(appJs, /page === "practice" && document\.querySelector\("\.listening-micro-cloze-card"\)/, 'Stage 5 micro-cloze keyboard handler must be scoped to practice page');
  assert.match(appJs, /\.listening-micro-cloze-card \.yd-cloze-chip:not\(\[disabled\]\)/, 'Number keys 1-9 must target enabled cloze chips');
  assert.match(appJs, /e\.key === "Backspace"[\s\S]*?\.yd-cloze-blank\.is-filled/, 'Backspace must clear the last filled cloze blank');
  assert.match(appJs, /\[data-cloze-check="1"\]:not\(\[disabled\]\)/, 'Enter must trigger the Check Weak Forms button');
});

test('v22.59.2: Night Mode covers progress-strip, recording-panel, studio-segments, settings-card, retry-box and 44px touch targets', () => {
  for (const sel of ['.progress-strip', '.recording-panel', '.studio-segments', '.settings-card', '.retry-box']) {
    assert.ok(stylesCss.includes(`html[data-theme="night"] ${sel}`), `Night Mode CSS must style ${sel}`);
  }
  assert.match(stylesCss, /\.studio-segments \.btn,\s*\.recording-panel \.btn,\s*\.yd-cloze-chip,\s*\.yd-cloze-blank\s*\{\s*min-height:\s*44px;\s*\}/);
});

test('v22.59.2: Version string synchronized to 22.59.2', () => {
  assert.equal(pkg.version, '22.59.2');
  assert.match(appJs, /22\.59\.2/);
});
