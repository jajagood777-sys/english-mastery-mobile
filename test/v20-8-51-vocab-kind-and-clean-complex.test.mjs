import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('v22.32.0: vocab card shows visible word-type pill row and Complex Imitation Lab uses clean single-drawer layout', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const cssSrc = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(appSrc, /vocab-kind-pill-row/);
  assert.match(appSrc, /⚡ Wakeup/);
  assert.match(appSrc, /complex-tools-drawer/);
  assert.match(appSrc, /complex-clean-header/);
  assert.match(cssSrc, /\.vocab-kind-pill-row/);
  assert.match(cssSrc, /\.complex-tools-drawer/);
});
