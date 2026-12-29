import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildLearnerDictionaryLinks,
  buildWordLookupCandidates,
  parseFreeDictionaryResponse,
  readCachedEnglishDictionary,
  writeCachedEnglishDictionary,
  fetchEnglishDictionaryEntry
} from '../reading-studio.mjs';

function makeMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
}

test('v22.27.1 buildLearnerDictionaryLinks builds combined Longman & Cambridge URLs', () => {
  const links = buildLearnerDictionaryLinks('  "Remember," ');
  assert.equal(links.word, 'Remember');
  assert.equal(links.slug, 'remember');
  assert.equal(links.longman, 'https://www.ldoceonline.com/dictionary/remember');
  assert.equal(links.cambridge, 'https://dictionary.cambridge.org/dictionary/english/remember');
});

test('v22.27.1 buildWordLookupCandidates handles inflected English forms', () => {
  assert.ok(buildWordLookupCandidates('sabotaging').includes('sabotage'));
  assert.ok(buildWordLookupCandidates('stepped').includes('step'));
  assert.ok(buildWordLookupCandidates('studies').includes('study'));
  assert.ok(buildWordLookupCandidates('strikes').includes('strike'));
});

test('v22.27.1 parseFreeDictionaryResponse extracts IPA and up to 2 concise English senses', () => {
  const parsed = parseFreeDictionaryResponse([
    {
      word: 'sabotage',
      phonetic: '/ˈsæb.ə.tɑːʒ/',
      meanings: [
        {
          partOfSpeech: 'verb',
          definitions: [
            {
              definition: 'To deliberately destroy, damage, or obstruct something, especially for political or military advantage.',
              example: 'Power lines from south Africa were sabotaged by rebel forces.'
            },
            {
              definition: 'To spoil or undermine a plan or effort intentionally.'
            },
            {
              definition: 'Third extra sense that should be trimmed.'
            }
          ]
        }
      ]
    }
  ], 'sabotaging');

  assert.equal(parsed.word, 'sabotaging');
  assert.equal(parsed.ipa, '/ˈsæb.ə.tɑːʒ/');
  assert.equal(parsed.senses.length, 2);
  assert.equal(parsed.senses[0].pos, 'v.');
  assert.ok(parsed.senses[0].example.includes('sabotaged'));
});

test('v22.27.1 fetchEnglishDictionaryEntry falls back to lemma and caches locally', async () => {
  const storage = makeMemoryStorage();
  const calls = [];
  const mockFetch = async (url) => {
    calls.push(url);
    if (url.endsWith('/sabotaging')) return { ok: false, status: 404 };
    if (url.endsWith('/sabotage')) {
      return {
        ok: true,
        status: 200,
        json: async () => ([{
          word: 'sabotage',
          phonetic: '/ˈsæb.ə.tɑːʒ/',
          meanings: [{
            partOfSpeech: 'verb',
            definitions: [{ definition: 'To deliberately spoil or destroy something.', example: 'They tried to sabotage the deal.' }]
          }]
        }])
      };
    }
    return { ok: false, status: 404 };
  };

  const first = await fetchEnglishDictionaryEntry('sabotaging', { fetchImpl: mockFetch, storage });
  assert.ok(first);
  assert.equal(first.matchedLemma, 'sabotage');
  assert.equal(first.fromCache, false);
  assert.equal(first.senses[0].pos, 'v.');
  assert.ok(calls.some(u => u.endsWith('/sabotage')));

  const callCountAfterFirst = calls.length;
  const second = await fetchEnglishDictionaryEntry('sabotaging', { fetchImpl: mockFetch, storage });
  assert.ok(second);
  assert.equal(second.fromCache, true);
  assert.equal(calls.length, callCountAfterFirst);

  const cachedLemma = readCachedEnglishDictionary('sabotage', storage);
  assert.ok(cachedLemma);
  assert.equal(cachedLemma.senses[0].definition, 'To deliberately spoil or destroy something.');
});

test('v22.27.1 writeCachedEnglishDictionary rejects empty senses cleanly', () => {
  const storage = makeMemoryStorage();
  assert.equal(writeCachedEnglishDictionary('test', { word: 'test', senses: [] }, storage), false);
});

test('v22.27.1 app.js wires English-English popover, combined Longman+Cambridge bar, and AI context', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes('fetchEnglishDictionaryEntry'));
  assert.ok(appSrc.includes('buildLearnerDictionaryLinks'));
  assert.ok(appSrc.includes('readingPopoverLookupSeq'));
  assert.ok(appSrc.includes('Longman ↗'));
  assert.ok(appSrc.includes('Cambridge ↗'));
  assert.ok(appSrc.includes('reading-popover-mini-links'));
  assert.ok(appSrc.includes('if(st?.paragraphText)selectedParagraphText=st.paragraphText;'));

  const aiSrc = fs.readFileSync(new URL('../ai-tutor.mjs', import.meta.url), 'utf8');
  assert.ok(aiSrc.includes('Collins COBUILD'));
  assert.ok(aiSrc.includes('Longman LDOCE'));
});
