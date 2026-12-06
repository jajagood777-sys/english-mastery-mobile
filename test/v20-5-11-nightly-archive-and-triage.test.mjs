import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVocabularyPractice, checkVocabularyTaskLeak, resolveOptionMicroGloss, findLookAlikeWords } from '../vocab.mjs';
import { extractAudioTasks } from '../audio-tasks.mjs';
import { lookupOfflineLexicon } from '../mastery-os.mjs';
import { buildRadioPlaylist } from '../radio.mjs';

test('v20.8.20: normalizeVocabularyPractice & extractAudioTasks natively populate archivedExample and vocab_examples from example_en/target_sense', () => {
  const rawPack = {
    schema_version: '2.0',
    pack_id: 'TEST-R144-50',
    title: 'Test R14.4 Pack',
    vocabulary_practice: [
      {
        id: 'VP01',
        source_item_id: 'arch:dock',
        target: 'dock',
        prompt: 'Choose the word that completes the sentence.\nSentence: The ferry pulled into ____ nine.\nMeaning: structure where boats tie up',
        question_type: 'contextual_cloze',
        options: [
          { id: 'a', text: 'dock' },
          { id: 'b', text: 'zircon' },
          { id: 'c', text: 'duck' },
          { id: 'd', text: 'lock' }
        ],
        correct_option_ids: ['a'],
        explanation_en: 'Correct: dock (structure where boats tie up). Original example: The rescue boat returned to dock nine before noon.',
        batch_group: 'FSRS急迫到期',
        priorityTier: 'T0_LEECH_RESCUE',
        lapses: 2
      }
    ],
    original_word_items_read_only_archive: [
      {
        id: 'arch:dock',
        target: 'dock',
        target_sense: 'structure where boats tie up',
        example_en: 'The rescue boat returned to dock nine before noon.'
      },
      {
        id: 'arch:zircon',
        target: 'zircon',
        target_sense: 'flat open floor of a ship',
        example_en: 'Waves splashed across the wooden deck.'
      }
    ],
    readings: [
      { id: 'R1', title: 'Harbor Test', text: 'The rescue boat returned to dock nine before noon. Waves splashed across the wooden deck.' }
    ],
    items: [],
    speeches: [],
    transfer_tasks: []
  };

  const norm = normalizeVocabularyPractice(rawPack.vocabulary_practice, rawPack.original_word_items_read_only_archive, 'TEST-R144-50');
  assert.equal(norm.errors.length, 0);
  assert.equal(norm.tasks[0].postAnswerExample, 'The rescue boat returned to dock nine before noon.');
  assert.equal(checkVocabularyTaskLeak(norm.tasks[0]).hasLeak, false);
  assert.equal(norm.tasks[0].targetSense, 'structure where boats tie up');
  assert.equal(norm.tasks[0].priorityTier, 'T0_LEECH_RESCUE');
  assert.equal(norm.tasks[0].lapses, 2);

  // extractAudioTasks now automatically includes vocab_examples!
  const audioRes = extractAudioTasks(rawPack);
  assert.equal(audioRes.byCategory.vocab_words?.total, 1);
  assert.equal(audioRes.byCategory.vocab_examples?.total, 1);

  // lookupOfflineLexicon resolves example_en & target_sense
  const hits = lookupOfflineLexicon('dock', {
    items: [],
    vocabularyPractice: norm.tasks,
    originalWordArchive: rawPack.original_word_items_read_only_archive
  });
  assert.ok(hits.length >= 1);
  assert.equal(hits[0].senseEn, 'structure where boats tie up');
  assert.equal(hits[0].example, 'The rescue boat returned to dock nine before noon.');

  // resolveOptionMicroGloss & findLookAlikeWords resolve target_sense
  const gloss = resolveOptionMicroGloss({ id: 'b', text: 'zircon' }, norm.tasks[0], rawPack.original_word_items_read_only_archive);
  assert.ok(gloss.includes('flat open floor'));
  const arch2 = [...rawPack.original_word_items_read_only_archive, { id: 'arch:docks', target: 'docks', target_sense: 'harbor piers where ships load', example_en: 'Cargo waited along the docks.' }];
  const lookalikes = findLookAlikeWords(norm.tasks[0], arch2);
  const docksHit = lookalikes.find(x => x.word === 'docks');
  assert.ok(docksHit && docksHit.gloss.includes('harbor piers'));

  // Pocket Radio includes both headword and example segment
  const tracks = buildRadioPlaylist({
    channel: 'today_full',
    scope: 'today',
    activePackId: 'TEST-R144-50',
    vocabularyPractice: norm.tasks
  });
  const vocabTrack = tracks.find(t => t.kind === 'vocab');
  assert.ok(vocabTrack);
  assert.deepEqual(vocabTrack.segments, ['dock', 'The rescue boat returned to dock nine before noon.']);
});
