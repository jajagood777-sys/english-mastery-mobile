import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const coreMjs = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('v22.45.0: version bumped to 22.45.0 across package.json, core.mjs, and sw.js', () => {
  assert.equal(pkg.version, '22.45.0');
  assert.match(coreMjs, /APP_VERSION\s*=\s*['"]22\.45\.0['"]/);
  assert.match(swJs, /22\.45\.0/);
});

test('v22.45.0 Fix #1: FSRS daily load map & Companion Battle Report export use Beijing Time (shanghaiDateStamp)', () => {
  const loadMapBlock = appJs.match(/function buildFsrsDailyLoadMap\([\s\S]*?\n\}/);
  assert.ok(loadMapBlock, 'buildFsrsDailyLoadMap must exist');
  assert.match(loadMapBlock[0], /shanghaiDateStamp\(new Date\(Number\(c\.dueMs\)\)\)/);
  assert.doesNotMatch(loadMapBlock[0], /toISOString\(\)\.slice\(0,\s*10\)/);

  const compExportBlock = appJs.match(/async function exportCompanionBattleReport\([\s\S]*?\n\}/);
  assert.ok(compExportBlock, 'exportCompanionBattleReport must exist');
  assert.match(compExportBlock[0], /shanghaiDateStamp\(new Date\(exportedAt\)\)/);
  assert.doesNotMatch(compExportBlock[0], /exportedAt\.slice\(0,\s*10\)/);
});

test('v22.45.0 Fix #2: navActive() accurately maps all study, archive, and settings sub-pages to bottom nav tabs', () => {
  const navBlock = appJs.match(/function navActive\(\)\{[^\n]+\}/);
  assert.ok(navBlock, 'navActive must exist');
  const nb = navBlock[0];
  for (const sub of ['library', 'settings', 'companion', 'reports', 'summary', 'spelling', 'practice', 'transfer', 'complexLab', 'flexible', 'comicTheater', 'storyPractice']) {
    assert.ok(nb.includes(`'${sub}'`), `navActive must map sub-page '${sub}'`);
  }
});

test('v22.45.0 UX #3: all modals site-wide use bindModalDismiss for Escape & backdrop tap-to-dismiss', () => {
  const modalFns = [
    'showStaleConflictDraftDialog',
    'showVisualDialog',
    'showGuide',
    'showHandoffCopyFallback',
    'showModeSwitchDialog',
    'showCardDialog',
    'showEditDialog',
  ];
  for (const fn of modalFns) {
    const m = appJs.match(new RegExp(`function ${fn}\\([^\\)]*\\)\\{[\\s\\S]{0,600}`));
    assert.ok(m, `${fn} must exist`);
    assert.match(m[0], /bindModalDismiss\(/, `${fn} must wire bindModalDismiss`);
  }
});

test('v22.45.0 UX #4: notify() supports tap-to-dismiss and scales duration for longer messages', () => {
  const notifyBlock = appJs.match(/function notify\([^\)]*\)\{[^\n]+\}/);
  assert.ok(notifyBlock, 'notify must exist');
  assert.match(notifyBlock[0], /n\.onclick=\(\)=>\{clearTimeout\(toastTimer\);n\.hidden=true;\}/);
  assert.match(notifyBlock[0], /Math\.min\(6200,Math\.max\(3800,/);
  assert.match(stylesCss, /\.notice\{cursor:pointer;touch-action:manipulation;user-select:none\}/);
});
