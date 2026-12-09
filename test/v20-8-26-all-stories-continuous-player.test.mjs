import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildAllStoriesPlaylist,
  splitStoryParagraphs,
} from '../p1-all-stories-player.mjs';
import { APP_VERSION } from '../core.mjs';

test('v20.8.35 buildAllStoriesPlaylist collects and dedupes all accumulated stories with paragraph segments', () => {
  assert.equal(APP_VERSION, '20.8.35');
  const readings = [
    { id: 'r1', title: 'Gu Zhen Ren 1651', text: 'First **bold** paragraph here.\n\nSecond paragraph continues the tale.' },
    { id: 'r1', title: 'Gu Zhen Ren 1651 Duplicate', text: 'Should be deduped.' },
    { id: 'r2', title: 'Gu Zhen Ren 1652', text: 'Another chapter opens cleanly.\n\nFang Yuan looked across the sea.' },
    { id: 'r3', title: 'Empty Story', text: '   ' },
  ];
  const eps = buildAllStoriesPlaylist(readings);
  assert.equal(eps.length, 2);
  assert.equal(eps[0].isStoryEpisode, true);
  assert.equal(eps[0].segments.length, 2);
  assert.equal(eps[0].segments[0], 'First bold paragraph here.');
  assert.equal(eps[1].title, 'Gu Zhen Ren 1652');
  assert.equal(splitStoryParagraphs('Para A.\n\nPara B.').length, 2);
});

test('v20.8.35 app.js wires all_stories channel, continuous paragraph playback, and Reading page 1-tap launch button', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes("from './p1-all-stories-player.mjs'"));
  assert.ok(appSrc.includes('radioChannel === "all_stories"'));
  assert.ok(appSrc.includes('episode.isStoryEpisode'));
  assert.ok(appSrc.includes('createAllStoriesPlayButton'));
});
