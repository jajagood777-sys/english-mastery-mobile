import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION } from '../core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const recJs = fs.readFileSync(path.join(root, 'recordings.mjs'), 'utf8');
const smJs = fs.readFileSync(path.join(root, 'state-mirror.mjs'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.42.0 version lock and manifest cold-launch palette sync', () => {
  assert.equal(APP_VERSION, '22.42.0');
  assert.equal(manifest.background_color, '#f6f4ef');
  assert.equal(manifest.theme_color, '#14532d');
});

test('v22.42.0 IndexedDB onblocked and tx.onabort resilience in recordings.mjs and state-mirror.mjs', () => {
  assert.match(recJs, /request\.onblocked=/);
  assert.ok((recJs.match(/tx\.onabort=/g) || []).length >= 4, 'recordings.mjs must guard all 4 IDB transactions with tx.onabort');
  assert.match(smJs, /req\.onblocked\s*=/);
  assert.ok((smJs.match(/tx\.onabort\s*=/g) || []).length >= 2, 'state-mirror.mjs must guard read/write transactions with tx.onabort');
});

test('v22.42.0 iOS Safari anti-autocorrect on textInput and textarea helpers', () => {
  assert.match(appJs, /function textarea[\s\S]{0,260}setAttribute\('autocorrect','off'\)/);
  assert.match(appJs, /function textInput[\s\S]{0,260}setAttribute\('autocorrect','off'\)/);
});

test('v22.42.0 Reading Recall single-line IME-guarded Enter submit and Transfer writing word-count target pill', () => {
  assert.match(appJs, /input\.addEventListener\('keydown',e=>\{if\(e\.isComposing\|\|e\.keyCode===229\)return;if\(e\.key==='Enter'\)\{e\.preventDefault\(\);j\.readingRecallDraft=input\.value\.trim\(\);/);
  assert.match(appJs, /yd-word-count-pill/);
  assert.match(css, /\.yd-word-count-pill\.is-in-range/);
  assert.match(css, /html\[data-theme="night"\] \.yd-word-count-pill\.is-in-range/);
});
