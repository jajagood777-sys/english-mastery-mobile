import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseFreeDictionaryResponse, EN_DICT_CACHE_KEY } from '../reading-studio.mjs';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const flagship = fs.readFileSync(new URL('../p2-flagship-v21.mjs', import.meta.url), 'utf8');

test('v22.10.1 version & dictionary cache key bumped to v2', () => {
  assert.equal(pkg.version, '22.10.1');
  assert.match(sw, /english-cultivation-static-v22\.10\.1/);
  assert.equal(EN_DICT_CACHE_KEY, 'yd_en_dict_cache_v2');
});

test('v22.10.1 dictionary parser rejects circular and obscure definitions for "inner"', () => {
  const wiktionaryInner = [
    {
      word: 'inner',
      phonetic: '/ˈɪnə/',
      meanings: [
        {
          partOfSpeech: 'noun',
          definitions: [
            { definition: 'An inner part.' },
            { definition: 'A duvet, excluding the cover.' }
          ]
        },
        {
          partOfSpeech: 'adjective',
          definitions: [
            {
              definition: 'Located inside or close to the center; private and kept in your mind.',
              example: 'He felt a quiet inner strength.'
            }
          ]
        }
      ]
    }
  ];
  const parsed = parseFreeDictionaryResponse(wiktionaryInner, 'inner');
  assert.ok(parsed);
  assert.equal(parsed.senses[0].pos, 'adj.');
  assert.match(parsed.senses[0].definition, /Located inside/);
  assert.doesNotMatch(parsed.senses[0].definition, /^An inner part/i);
});

test('v22.10.1 Pause button sets userPaused so 1s interval never restarts a paused timer', () => {
  assert.match(app, /if\(!data\.activeSession\.running&&!data\.activeSession\.userPaused\)/);
  assert.match(app, /if\(!j\.readingRunning&&!j\.readingUserPaused\)/);
  assert.match(app, /pauseSession\(\{userInitiated:true\}\)/);
  assert.match(app, /pauseJourneyReading\(\{userInitiated:true\}\)/);
  assert.match(app, /s\.userPaused=false;/);
});

test('v22.10.1 Reading coverage HUD is collapsed by default and popover supports recursive word lookup & opaque glass', () => {
  assert.match(app, /let ydReadingStatusCue=false;/);
  assert.match(flagship, /yd-read-hud yd-read-hud-drawer/);
  assert.match(app, /reading-def-word/);
  assert.match(app, /reading-popover-back-btn/);
  assert.match(css, /\.reading-word-popover\.yd-swipe-sheet\{background:rgba\(255,255,255,\.98\) !important/);
});
