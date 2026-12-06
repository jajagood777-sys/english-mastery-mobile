import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  extractReadingTargetWords,
  buildYouglishUrl,
  scheduleRadioSleepTimer,
  getRadioSleepRemainingMin,
  clearRadioSleepTimer,
  composeThreeStepSentence
} from '../p1-reading-radio-complex.mjs';

test('#032 extractReadingTargetWords collects bold & pack words with paragraph indices up to 18', () => {
  const paras = [
    'The **pervasive** mist hung over the village.',
    'He made a **consistent** effort to mitigate every risk.'
  ];
  const res = extractReadingTargetWords(paras, ['mitigate', 'pervasive']);
  assert.equal(res.length, 3);
  assert.deepEqual(res.map(x => [x.word, x.paragraphIndex]), [
    ['pervasive', 0],
    ['consistent', 1],
    ['mitigate', 1]
  ]);
});

test('#055 sleep timer schedules, reports remaining minutes, and clears cleanly', () => {
  clearRadioSleepTimer();
  assert.equal(getRadioSleepRemainingMin(), 0);
  scheduleRadioSleepTimer(15, () => {});
  assert.ok(getRadioSleepRemainingMin() >= 14 && getRadioSleepRemainingMin() <= 15);
  clearRadioSleepTimer();
  assert.equal(getRadioSleepRemainingMin(), 0);
});

test('#057 buildYouglishUrl sanitizes IPA/punctuation and builds safe https URL', () => {
  assert.equal(buildYouglishUrl('pervade /pərˈveɪd/', 'us'), 'https://youglish.com/pronounce/pervade/english/us');
  assert.equal(buildYouglishUrl('where my passion lies', 'uk'), 'https://youglish.com/pronounce/where%20my%20passion%20lies/english/uk');
  assert.equal(buildYouglishUrl('   '), null);
});

test('#062 composeThreeStepSentence builds clean punctuated complex sentences', () => {
  assert.equal(
    composeThreeStepSentence('Although', 'the schedule is tight', 'I still review every evening'),
    'Although the schedule is tight, I still review every evening.'
  );
  assert.equal(composeThreeStepSentence('Because', '', ''), '');
});

test('v20.8.22 static wiring preserves release-safety line 2, sw precache, and all P1 Batch 3 hooks', () => {
  const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appJs.split('\n')[1], /release-safety\.mjs/);
  assert.match(appJs, /p1-reading-radio-complex\.mjs/);
  assert.match(appJs, /createReadingTargetPillStrip/);
  assert.match(appJs, /createRadioSleepAndYouglishBar/);
  assert.match(appJs, /mountComplexSkeletonHelper/);

  const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(swJs, /english-cultivation-static-v20\.8\.22/);
  assert.match(swJs, /p1-reading-radio-complex\.mjs/);
});
