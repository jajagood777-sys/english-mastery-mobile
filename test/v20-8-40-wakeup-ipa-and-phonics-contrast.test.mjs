import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { extractTaskIpa, buildWakeupDialogueTurns } from '../p1-wakeup-dialogue-stage.mjs';
import { PHONICS_DAY1_VOWEL_CONTRASTS } from '../p1-phonics-7day-sync.mjs';
import { APP_VERSION } from '../core.mjs';

test('v20.8.45: extractTaskIpa reads ipa/phonetic/pronunciation/usIpa cleanly', () => {
  assert.equal(APP_VERSION, '20.8.45');
  assert.equal(extractTaskIpa({ ipa: ' /ˈprɪs.tiːn/ ' }), '/ˈprɪs.tiːn/');
  assert.equal(extractTaskIpa({ phonetic: '/ˈɑːk.tə.pəs/' }), '/ˈɑːk.tə.pəs/');
  assert.equal(extractTaskIpa({ pronunciation: '/ˈreɪn.boʊ/' }), '/ˈreɪn.boʊ/');
  assert.equal(extractTaskIpa({ usIpa: '/bɔːrd/' }), '/bɔːrd/');
  assert.equal(extractTaskIpa({ target: 'pristine' }), '');
  assert.equal(extractTaskIpa(null), '');
});

test('v20.8.45: buildWakeupDialogueTurns uses distinct secondExample and avoids echoing identical sentence', () => {
  const withAlt = buildWakeupDialogueTurns({
    target: 'pristine',
    archivedExample: 'The morning snow left the courtyard completely pristine.',
    secondExample: 'The old comic book was still in pristine condition.',
  });
  assert.equal(withAlt.length, 2);
  assert.equal(withAlt[1].lines[1].text, 'The old comic book was still in pristine condition.');

  const singleOnly = buildWakeupDialogueTurns({
    target: 'pristine',
    archivedExample: 'The morning snow left the courtyard completely pristine.',
  });
  assert.equal(singleOnly.length, 2);
  assert.ok(!singleOnly[1].lines[1].text.includes('The morning snow left the courtyard completely pristine.'));
});

test('v20.8.45: PHONICS_DAY1_VOWEL_CONTRASTS provides A/E and O/U minimal pairs and styles/sw are synced', () => {
  assert.equal(PHONICS_DAY1_VOWEL_CONTRASTS.length, 2);
  assert.equal(PHONICS_DAY1_VOWEL_CONTRASTS[0].id, 'short-a-vs-e');
  assert.equal(PHONICS_DAY1_VOWEL_CONTRASTS[0].pairs.length, 3);
  assert.equal(PHONICS_DAY1_VOWEL_CONTRASTS[1].id, 'short-o-vs-u');
  assert.equal(PHONICS_DAY1_VOWEL_CONTRASTS[1].pairs.length, 3);

  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(css.includes('.yd-wakeup-ipa'));
  assert.ok(css.includes('.phonics-contrast-details'));
  assert.ok(sw.includes('english-cultivation-static-v20.8.45'));
});
