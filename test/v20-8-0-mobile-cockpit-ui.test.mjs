import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION } from '../core.mjs';

test('v22.48.0: APP_VERSION is 22.48.0', () => {
  assert.equal(APP_VERSION, '22.48.0');
});

test('v22.48.0: Journey Flow Ribbon uses single-row clickable stage buttons and compact cockpit styling', () => {
  const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const cssSrc = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(appSrc, /compact-cockpit-ribbon/);
  assert.match(appSrc, /pill\.setAttribute\("role",\s*"tab"\)/);
  assert.match(appSrc, /j\.index\s*=\s*idx;/);
  assert.match(cssSrc, /\.journey-flow-ribbon\.compact-cockpit-ribbon\s+\.journey-flow-pills[\s\S]*flex-wrap:\s*nowrap\s*!important/);
  assert.match(cssSrc, /overflow-x:\s*auto\s*!important/);
});

test('v22.48.0: Vocab secondary triage and commute controls are collapsed inside study-tools-drawer', () => {
  const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const cssSrc = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(appSrc, /toolsDrawer\.className\s*=\s*'study-tools-drawer'/);
  assert.match(appSrc, /toolsBody\.append\(triageBar,\s*commuteBar\)/);
  assert.match(cssSrc, /\.study-tools-drawer/);
  assert.match(cssSrc, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
});
