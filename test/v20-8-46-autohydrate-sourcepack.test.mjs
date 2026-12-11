import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hydrateDailyPackVocab } from '../vocab.mjs';

test('v20.8.46 hydrateDailyPackVocab backfills ipa, secondExample, and wakeupDialogues from sourcePack.raw', () => {
  const rawPack = {
    vocabulary_practice: [
      {
        id: '20261211-VP001',
        target: 'deduction',
        ipa: '/dɪˈdʌkʃən/',
        second_example: 'Her quick deduction solved the puzzle.',
        wakeup_dialogues: [
          {
            title: '对话 1',
            lines: [
              { speaker: '👨 男', gender: 'male', text: 'From the muddy footprints, she made a quick deduction about the visitor.' },
              { speaker: '👩 女', gender: 'female', text: 'Got it — deduction means reasoning from clues.' },
            ],
          },
        ],
      },
    ],
  };
  const stalePack = {
    packId: 'EN-DAILY-20261211',
    vocabularyPractice: [
      { id: '20261211-VP001', target: 'deduction', ipa: '', secondExample: '', wakeupDialogues: [] },
    ],
    sourcePack: { raw: JSON.stringify(rawPack) },
  };
  const hydrated = hydrateDailyPackVocab(stalePack);
  assert.equal(hydrated.vocabularyPractice[0].ipa, '/dɪˈdʌkʃən/');
  assert.equal(hydrated.vocabularyPractice[0].secondExample, 'Her quick deduction solved the puzzle.');
  assert.equal(hydrated.vocabularyPractice[0].wakeupDialogues.length, 1);
  assert.equal(hydrated.vocabularyPractice[0].wakeupDialogues[0].lines.length, 2);
});

test('v20.8.46 hydrateDailyPackVocab also backfills ipa from persisted originalWordArchive when sourcePack is null', () => {
  const stalePack = {
    packId: 'EN-DAILY-20261211',
    vocabularyPractice: [
      { id: '20261211-VP002', target: 'pristine', ipa: '', secondExample: '', wakeupDialogues: [] },
    ],
    originalWordArchive: [
      { word: 'pristine', ipa: '/ˈprɪstiːn/', second_example: 'The mountain lake stayed pristine.' },
    ],
    sourcePack: null,
  };
  const hydrated = hydrateDailyPackVocab(stalePack);
  assert.equal(hydrated.vocabularyPractice[0].ipa, '/ˈprɪstiːn/');
  assert.equal(hydrated.vocabularyPractice[0].secondExample, 'The mountain lake stayed pristine.');
});

test('v20.8.46 app.js calls hydrateDailyPackVocab inside load() before clearing sourcePack', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(appSrc, /hydrateDailyPackVocab\(safe\.dailyPack\)/);
  const idxHydrate = appSrc.indexOf('hydrateDailyPackVocab(safe.dailyPack)');
  const idxClear = appSrc.indexOf('sourcePack:null', idxHydrate);
  assert.ok(idxHydrate > 0 && idxClear > idxHydrate, 'hydrateDailyPackVocab must run before sourcePack is cleared');
});
