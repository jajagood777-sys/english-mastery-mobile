import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';

test('v22.59.2 bumps APP_VERSION and sw.js cache to 22.59.2', () => {
  assert.equal(APP_VERSION, '22.59.2');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /english-cultivation-static-v22\.59\.2/);
});

test('v22.59.2 enforces iOS PWA storage.persist, raw spelling input, starter_frame/HVPT helpers & touch anti-zoom', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(app, /navigator\.storage\?\.persist/);
  assert.match(app, /input\.autocorrect='off';input\.autocapitalize='none';input\.spellcheck=false;/);
  assert.match(app, /function formatTransferStarterFrame/);
  assert.match(app, /💡 Insert Starter Frame/);
  assert.match(app, /function getHvptRotationNotice/);
  assert.match(css, /touch-action:\s*manipulation/);
  assert.match(css, /font-size:\s*max\(16px,\s*1rem\)/);
});
