import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.52.0: Apple Music single-screen header replaces top channel nav bar and moves categories into playlist', () => {
  assert.match(app, /yd-apple-grabber/, 'Apple Music sheet grabber should exist');
  assert.match(app, /yd-apple-channel-trigger/, 'Centered channel switcher pill should exist');
  assert.doesNotMatch(app, /panel\.append\(chRow\)/, 'Top channel nav bar must not be appended directly to panel');
  assert.match(app, /plBox\.append\(chRow,\s*searchInp,\s*plList\)/, 'Category pills must live inside the Library/Queue playlist box');
});

test('v22.52.0: bulletproof single-scroll container prevents iOS Safari playlist lockup', () => {
  assert.match(css, /\.pocket-radio-panel\.is-music-app\.is-playlist-open\s*\{[^}]*overflow:\s*hidden\s*!important/s);
  assert.match(css, /\.pocket-radio-panel\.is-music-app\.is-playlist-open \.radio-playlist-list\s*\{[^}]*display:\s*block\s*!important[^}]*overflow-y:\s*auto\s*!important[^}]*padding:\s*2px 2px 56px 0\s*!important/s);
  assert.match(css, /\.pocket-radio-panel\.is-music-app\.is-playlist-open \.radio-playlist-row\s*\{[^}]*flex-shrink:\s*0\s*!important/s);
});
