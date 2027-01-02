import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const p1 = fs.readFileSync(path.join(root, 'p1-music-player-engine.mjs'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.59.2: music hero hides vinyl disc in playlist view even when hasLyrics is false', () => {
  assert.match(p1, /if \(viewMode === 'cover'\)/, 'Vinyl disc must only render in cover view');
  assert.doesNotMatch(p1, /if \(viewMode === 'cover' \|\| !hasLyrics\)/, 'Must not force vinyl disc in playlist view');
  assert.doesNotMatch(p1, /锁屏后可在通知栏直接切歌/, 'Redundant lockscreen caption should be removed');
  assert.match(p1, /hasLyrics \|\| viewMode === 'playlist'/, 'Playlist view must offer 1-tap return to Cover');
});

test('v22.59.2: channel switch resets radioMusicViewMode to cover and consolidates bottom drawers', () => {
  assert.match(app, /radioPlaylistFilter = "";\s*\n\s*radioPlayerTab = stayInLibrary \? "playlist" : "lyrics";\s*\n\s*radioMusicViewMode = stayInLibrary \? "playlist" : "cover";/);
  assert.match(app, /radioToolsNodes\.push\(intensiveDetails\);/);
  assert.match(app, /radioToolsNodes\.push\(moreDetails\);/);
  assert.match(app, /viewTabs\.childElementCount > 1/);
});

test('v22.59.2: dark-native high-contrast playlist and search CSS under .pocket-radio-panel.is-music-app', () => {
  assert.match(css, /\.pocket-radio-panel\.is-music-app \.radio-playlist-row\s*\{[^}]*color:\s*#f8fafc/s);
  assert.match(css, /\.pocket-radio-panel\.is-music-app \.radio-playlist-row\.is-active\s*\{[^}]*color:\s*#ffffff/s);
  assert.match(css, /\.pocket-radio-panel\.is-music-app \.radio-playlist-search\s*\{[^}]*color:\s*#f8fafc/s);
  assert.match(css, /\.pocket-radio-panel\.is-music-app \.radio-playlist-list\s*\{[^}]*max-height:\s*min\(46vh,\s*360px\)/s);
  assert.match(css, /\.pocket-radio-panel\.is-music-app \.radio-channel-grid\s*\{[^}]*flex-wrap:\s*nowrap/s);
});
