/**
 * Smart Vocabulary Touch Engine (11.0.0)
 * Supports 14 candidate vocabulary question types, strict schema 2.0 validation,
 * source-archive lookup, Intra-Journey Micro-Rehearsal,
 * and honest recognition-only evidence grading.
 *
 * CRITICAL RULE: Multiple-choice recognition is NEVER recorded as K or independent recall.
 */

export const KNOWLEDGE_TRACKS = Object.freeze([
  'vocab',
  'grammar',
  'collocation',
  'phonics',
  'speaking',
  'writing'
]);

export const KNOWLEDGE_TRACK_META = Object.freeze({
  vocab: { id: 'vocab', label: '📚 Vocab', shortLabel: 'Vocab', pillClass: 'is-track-vocab' },
  grammar: { id: 'grammar', label: '📐 Grammar', shortLabel: 'Grammar', pillClass: 'is-track-grammar' },
  collocation: { id: 'collocation', label: '🔗 Collocation', shortLabel: 'Collocation', pillClass: 'is-track-collocation' },
  phonics: { id: 'phonics', label: '🎙️ Phonics', shortLabel: 'Phonics', pillClass: 'is-track-phonics' },
  speaking: { id: 'speaking', label: '🗣️ Speaking', shortLabel: 'Speaking', pillClass: 'is-track-speaking' },
  writing: { id: 'writing', label: '✍️ Writing', shortLabel: 'Writing', pillClass: 'is-track-writing' }
});

export const VOCAB_QUESTION_TYPES = Object.freeze([
  'contextual_inference',
  'contextual_cloze',
  'reverse_definition',
  'definition_recognition',
  'synonym_discrimination',
  'collocation_challenge',
  'confusable_words',
  'phrasal_verb_selection',
  'register_appropriateness',
  'morphology_derivation',
  'antonym_contrast',
  'idiom_in_context',
  'audio_word_recognition',
  'sentence_paraphrase_match',
  'grammar_spot_fix',
  'clause_word_order',
  'article_quantifier_lock',
  'phonics_sound_check',
  'speaking_surgery_choice',
  'writing_red_light_fix'
]);

export const VOCAB_TYPE_LABELS = Object.freeze({
  contextual_inference: 'Context Inference',
  contextual_cloze: 'Contextual Cloze',
  reverse_definition: 'Reverse Definition',
  definition_recognition: 'Definition Match',
  synonym_discrimination: 'Synonym Nuance',
  collocation_challenge: 'Collocation',
  confusable_words: 'Confusable Words',
  phrasal_verb_selection: 'Phrasal Verb',
  register_appropriateness: 'Register',
  morphology_derivation: 'Word Family',
  antonym_contrast: 'Antonym Contrast',
  idiom_in_context: 'Idiom in Context',
  audio_word_recognition: 'Audio Recognition',
  sentence_paraphrase_match: 'Paraphrase Match',
  grammar_spot_fix: 'Grammar Spot-Fix',
  clause_word_order: 'Clause Word Order',
  article_quantifier_lock: 'Article & Quantifier',
  phonics_sound_check: 'Phonics Sound Check',
  speaking_surgery_choice: 'Speaking Surgery',
  writing_red_light_fix: 'Writing Red-Light'
});

export function inferKnowledgeTrack(rawTrack = '', rawType = '', atomicCode = '') {
  const tr = String(rawTrack || '').trim().toLowerCase();
  if (tr) {
    if (KNOWLEDGE_TRACKS.includes(tr)) return tr;
    if (/grammar|syntax|clause|tense|agreement/.test(tr)) return 'grammar';
    if (/colloc|phrase|preposition|article/.test(tr)) return 'collocation';
    if (/phonic|pronun|stress|sound|ipa|audio_phon/.test(tr)) return 'phonics';
    if (/speak|vlog|oral|aud_web/.test(tr)) return 'speaking';
    if (/writ|essay|red_light|punct/.test(tr)) return 'writing';
    if (/vocab|word|lex|receptive|active/.test(tr)) return 'vocab';
  }
  const tp = String(rawType || '').trim().toLowerCase();
  if (['grammar_spot_fix', 'clause_word_order', 'article_quantifier_lock'].includes(tp)) return 'grammar';
  if (tp === 'phonics_sound_check') return 'phonics';
  if (tp === 'speaking_surgery_choice') return 'speaking';
  if (tp === 'writing_red_light_fix') return 'writing';
  const ac = String(atomicCode || '').trim().toUpperCase();
  if (/^G\d/.test(ac)) return 'grammar';
  if (/^C\d/.test(ac)) return 'collocation';
  if (/^P\d/.test(ac)) return 'phonics';
  if (/^(?:S\d|VLOG_|AUD_WEB_)/.test(ac)) return 'speaking';
  if (/^W\d/.test(ac)) return 'writing';
  return 'vocab';
}

const cleanVocab = value => String(value ?? '').replace(/\r/g, '').trim();
const normVocab = value => cleanVocab(value).toLocaleLowerCase().replace(/\s+/g, ' ');

export function validateVocabularyTask(raw, index = 0) {
  const errors = [];
  if (!raw || typeof raw !== 'object') {
    return { valid: false, errors: [`Vocabulary item #${index + 1} is not a valid object.`], task: null };
  }
  const id = cleanVocab(raw.id || raw.task_id || raw.question_id);
  const sourceItemId = cleanVocab(raw.source_item_id || raw.sourceItemId || id);
  const rawType = cleanVocab(raw.type || raw.question_type || 'definition_recognition').toLowerCase().replaceAll('-', '_').replaceAll(' ', '_');
  const type = VOCAB_QUESTION_TYPES.includes(rawType) ? rawType : 'definition_recognition';
  const prompt = cleanVocab(raw.prompt || raw.question);
  if (!id) errors.push(`Vocabulary item #${index + 1} is missing a stable id.`);
  if (!prompt || prompt.length < 6) errors.push(`Vocabulary item ${id || index + 1} is missing a valid prompt.`);

  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  if (rawOptions.length < 2 || rawOptions.length > 6) {
    errors.push(`Vocabulary item ${id || index + 1} must have 2–6 options (found ${rawOptions.length}).`);
  }
  const options = [];
  const optionIds = new Set();
  const optionTexts = new Set();
  rawOptions.forEach((opt, optIdx) => {
    const optId = cleanVocab(typeof opt === 'object' ? (opt.id || opt.key || String.fromCharCode(65 + optIdx)) : String.fromCharCode(65 + optIdx));
    const optText = cleanVocab(typeof opt === 'object' ? (opt.text || opt.label || opt.value) : opt);
    if (!optText) {
      errors.push(`Vocabulary item ${id || index + 1} option ${optId} is empty.`);
      return;
    }
    if (optionIds.has(optId)) {
      errors.push(`Vocabulary item ${id || index + 1} has duplicate option ID: ${optId}.`);
      return;
    }
    const textKey = normVocab(optText);
    if (optionTexts.has(textKey)) {
      errors.push(`Vocabulary item ${id || index + 1} has duplicate option text: "${optText}".`);
      return;
    }
    optionIds.add(optId);
    optionTexts.add(textKey);
    const optGloss = cleanVocab(typeof opt === 'object' ? (opt.gloss || opt.gloss_en || opt.microGloss || '') : '');
    options.push(optGloss ? { id: optId, text: optText, gloss: optGloss } : { id: optId, text: optText });
  });

  const rawCorrect = Array.isArray(raw.correct_option_ids)
    ? raw.correct_option_ids
    : Array.isArray(raw.correctOptionIds)
      ? raw.correctOptionIds
      : raw.correct_option_id || raw.correctOptionId || raw.answer
        ? [raw.correct_option_id || raw.correctOptionId || raw.answer]
        : [];
  const correctOptionIds = rawCorrect.map(cleanVocab).filter(Boolean);
  if (!correctOptionIds.length) {
    errors.push(`Vocabulary item ${id || index + 1} is missing correct_option_ids.`);
  } else {
    for (const cid of correctOptionIds) {
      if (!optionIds.has(cid)) {
        errors.push(`Vocabulary item ${id || index + 1} correct answer "${cid}" is not in the options list.`);
      }
    }
  }

  const explanationEn = cleanVocab(raw.explanation_en || raw.explanationEn || raw.explanation);
  if (!explanationEn) {
    errors.push(`Vocabulary item ${id || index + 1} is missing explanation_en.`);
  }

  if (errors.length) return { valid: false, errors, task: null };

  const sourceObj = raw.source && typeof raw.source === 'object' ? raw.source : {};
  const atomicCodeVal = cleanVocab(raw.atomic_code || raw.atomicCode || '') || null;
  const knowledgeTrack = inferKnowledgeTrack(
    raw.knowledge_track || raw.knowledgeTrack || raw.track || '',
    type,
    atomicCodeVal || ''
  );
  const rawSurg = raw.side_by_side_surgery || raw.sideBySideSurgery || raw.surgery || null;
  const sideBySideSurgery = (rawSurg && typeof rawSurg === 'object' && (cleanVocab(rawSurg.original) || cleanVocab(rawSurg.upgraded)))
    ? {
        original: cleanVocab(rawSurg.original || ''),
        upgraded: cleanVocab(rawSurg.upgraded || ''),
        fixCue: cleanVocab(rawSurg.fixCue || rawSurg.fix_cue || raw.fix_cue || raw.fixCue || '')
      }
    : null;
  return {
    valid: true,
    errors: [],
    task: {
      id,
      sourceItemId,
      type,
      typeLabel: VOCAB_TYPE_LABELS[type] || VOCAB_TYPE_LABELS.definition_recognition,
      knowledgeTrack,
      knowledgeTrackMeta: KNOWLEDGE_TRACK_META[knowledgeTrack] || KNOWLEDGE_TRACK_META.vocab,
      sideBySideSurgery,
      fixCue: cleanVocab(raw.fix_cue || raw.fixCue || sideBySideSurgery?.fixCue || ''),
      target: cleanVocab(raw.target || raw.word || ''),
      targetSense: cleanVocab(raw.target_sense || raw.targetSense || ''),
    memoryHook: cleanVocab(raw.memory_hook || raw.memoryHook || raw.mnemonic || raw.stream_a_hook || raw.streamAHook || ''),
      prompt,
      options,
      correctOptionIds,
      explanationEn,
      productionPrompt: cleanVocab(raw.production_prompt || raw.productionPrompt || ''),
      audioUrl: cleanVocab(raw.audio_url || raw.audioUrl || ''),
      ipa: cleanVocab(raw.ipa || raw.usIpa || raw.us_ipa || raw.phonetic || raw.pronunciation || ''),
      secondExample: cleanVocab(raw.second_example || raw.secondExample || ''),
      wakeupDialogues: Array.isArray(raw.wakeup_dialogues || raw.wakeupDialogues || raw.dialogues)
        ? (raw.wakeup_dialogues || raw.wakeupDialogues || raw.dialogues)
        : [],
      archivedExample: cleanVocab(raw.archived_example || raw.archivedExample || ''),
      commuteMode: cleanVocab(raw.commute_mode || raw.commuteMode || ''),
      batchGroup: cleanVocab(raw.batch_group || raw.batchGroup || ''),
      priorityTier: cleanVocab(raw.priority_tier || raw.priorityTier || ''),
      lapses: Number.isFinite(Number(raw.lapses)) ? Math.max(0, Number(raw.lapses)) : 0,
      isReviewMistake: Boolean(raw.is_review_mistake || raw.isReviewMistake || /错题|回炉|review_mistake/i.test(String(raw.batch_group || raw.batchGroup || ''))),
      priorMistakeNote: cleanVocab(raw.prior_mistake_note || raw.priorMistakeNote || ''),
      atomic_code: cleanVocab(raw.atomic_code || raw.atomicCode || '') || null,
      receptive_only_productive_gap: Boolean(raw.receptive_only_productive_gap ?? raw.receptiveOnlyProductiveGap),
      lookalikes: Array.isArray(raw.lookalikes)
        ? raw.lookalikes.map((entry) => {
            if (typeof entry === 'string') return { word: cleanVocab(entry), gloss: '', diffHint: '' };
            if (!entry || typeof entry !== 'object') return null;
            const word = cleanVocab(entry.word || entry.target || '');
            if (!word) return null;
            return {
              word,
              gloss: cleanVocab(entry.gloss || entry.gloss_en || entry.sense_en || ''),
              diffHint: cleanVocab(entry.diffHint || entry.diff_hint || '')
            };
          }).filter(Boolean)
        : [],
      supportLevel: cleanVocab(raw.support_level || raw.supportLevel || 'ORIGINAL_WORD_AND_EXAMPLE_WITH_NEW_DISTRACTORS'),
      source: {
        id: cleanVocab(sourceObj.id || raw.pack_id || ''),
        name: cleanVocab(sourceObj.name || 'Daily pack'),
        locator: cleanVocab(sourceObj.locator || sourceItemId)
      }
    }
  };
}

export function normalizeVocabularyPractice(rawList = [], archiveWords = [], packId = '') {
  const list = Array.isArray(rawList) ? rawList : [];
  const archive = Array.isArray(archiveWords) ? archiveWords : [];
  const archiveBySourceId = new Map();
  const archiveByTarget = new Map();
  for (const row of archive) {
    if (!row || typeof row !== 'object') continue;
    const sid = cleanVocab(row.id || row.source_item_id || row.sourceItemId);
    if (sid) archiveBySourceId.set(sid, row);
    const tgt = normVocab(row.target || row.word || '');
    if (tgt && !archiveByTarget.has(tgt)) archiveByTarget.set(tgt, row);
  }

  const tasks = [];
  const errors = [];
  const seenIds = new Set();

  list.forEach((raw, index) => {
    const checked = validateVocabularyTask(raw, index);
    if (!checked.valid) {
      errors.push(...checked.errors);
      return;
    }
    const task = checked.task;
    if (seenIds.has(task.id)) {
      errors.push(`Duplicate vocabulary task ID: ${task.id}`);
      return;
    }
    seenIds.add(task.id);

    const archivedWord = archiveBySourceId.get(task.sourceItemId) || archiveByTarget.get(normVocab(task.target)) || null;
    if (archivedWord) {
      if (!task.target) task.target = cleanVocab(archivedWord.target || archivedWord.word);
      if (!task.targetSense) task.targetSense = cleanVocab(archivedWord.definition_en || archivedWord.definitionEn || archivedWord.target_sense || archivedWord.targetSense);
      if (!task.ipa) task.ipa = cleanVocab(archivedWord.ipa || archivedWord.usIpa || archivedWord.us_ipa || archivedWord.phonetic || '');
      if (!task.archivedExample) task.archivedExample = cleanVocab(archivedWord.example || '');
      task.postAnswerExample = cleanVocab(task.archivedExample || archivedWord.example_en || archivedWord.exampleEn || '');
      task.archivedAdditionalContexts = Array.isArray(archivedWord.additional_contexts)
        ? archivedWord.additional_contexts.map(cleanVocab).filter(Boolean)
        : [];
      task.momoHistory = archivedWord.momo_history || null;
      task.externalWeakStatus = cleanVocab(archivedWord.external_weak_status || '');
    } else if (!task.target) {
      const correctOpt = task.options.find(opt => task.correctOptionIds.includes(opt.id));
      if (correctOpt && correctOpt.text.split(/\s+/).length <= 4) {
        task.target = correctOpt.text;
      }
    }
    task.packId = cleanVocab(task.source.id || packId);
    tasks.push(task);
  });

  return { tasks, errors };
}

export function evaluateVocabularyChoice(task, selectedOptionId) {
  if (!task || typeof task !== 'object') throw Error('Invalid vocabulary task.');
  const chosenId = cleanVocab(selectedOptionId);
  const options = Array.isArray(task.options) ? task.options : [];
  const chosenOpt = options.find(opt => opt.id === chosenId) || null;
  const correctIds = Array.isArray(task.correctOptionIds) ? task.correctOptionIds : [];
  const correctOpts = options.filter(opt => correctIds.includes(opt.id));
  if (!chosenOpt) {
    return {
      status: 'blank',
      correct: false,
      selectedOptionId: '',
      selectedText: '',
      correctOptionIds: correctIds,
      correctText: correctOpts.map(o => `${o.id}. ${o.text}`).join(' / '),
      recognitionOnly: true,
      countsAsMasteryK: false
    };
  }
  const isCorrect = correctIds.includes(chosenOpt.id);
  return {
    status: isCorrect ? 'correct' : 'incorrect',
    correct: isCorrect,
    selectedOptionId: chosenOpt.id,
    selectedText: chosenOpt.text,
    correctOptionIds: correctIds,
    correctText: correctOpts.map(o => `${o.id}. ${o.text}`).join(' / '),
    explanationEn: cleanVocab(task.explanationEn),
    recognitionOnly: true,
    countsAsMasteryK: false
  };
}

/**
 * Builds an Intra-Journey Micro-Rehearsal queue
 * grounded in Retrieval Practice + Corrective Feedback research (Roediger & Karpicke 2006).
 * Selects up to `maxItems` tasks that were missed on the first attempt and not yet rehearsed.
 */
export function buildIntraSessionRehearsalQueue(tasks = [], attempts = [], { maxItems = 5 } = {}) {
  const validTasks = Array.isArray(tasks) ? tasks : [];
  const validAttempts = Array.isArray(attempts) ? attempts : [];
  const taskMap = new Map(validTasks.map(t => [cleanVocab(t?.id), t]));
  const passedDelayedRetryBaseIds = new Set();
  for (const att of validAttempts) {
    if (!att || typeof att !== 'object') continue;
    const attId = cleanVocab(att.taskId || att.id);
    const isRetry = Boolean(att.isDelayedRetry) || /__retry$/.test(attId);
    if (isRetry) {
      const retryPassed = att.firstCheck != null ? Boolean(att.firstCheck.correct) : Boolean(att.correct);
      if (retryPassed) {
        const baseId = cleanVocab(att.originalTaskId || attId.replace(/__retry$/, ''));
        if (baseId) passedDelayedRetryBaseIds.add(baseId);
      }
    } else if (att.delayedRetryPassed === true && attId) {
      passedDelayedRetryBaseIds.add(attId);
    }
  }
  const queue = [];
  const seen = new Set();

  for (const attempt of validAttempts) {
    if (!attempt || attempt.skipped) continue;
    const tid = cleanVocab(attempt.taskId || attempt.id);
    if (!tid || seen.has(tid)) continue;
    if (Boolean(attempt.isDelayedRetry) || /__retry$/.test(tid)) continue;
    const failedFirst = attempt.firstCheck ? !attempt.firstCheck.correct : attempt.correct === false;
    if (!failedFirst) continue;
    if (attempt.rehearsalCompleted) continue;
    if (attempt.delayedRetryPassed === true || passedDelayedRetryBaseIds.has(tid)) continue;
    const task = taskMap.get(tid);
    if (!task) continue;
    seen.add(tid);

    const correctOpt = (task.options || []).find(o => (task.correctOptionIds || []).includes(o.id));
    const targetWord = cleanVocab(task.target || correctOpt?.text || '');
    const normSense = cleanVocab(task.targetSense).toLowerCase().replace(/[.;!?]+$/, '');
    const normCorrectText = cleanVocab(correctOpt?.text || '').toLowerCase().replace(/[.;!?]+$/, '');
    const avgOptWords = (task.options || []).length
      ? (task.options || []).reduce((sum, o) => sum + cleanVocab(o?.text || '').split(/\s+/).filter(Boolean).length, 0) / task.options.length
      : 0;
    const optionsAreDefinitions = Boolean(
      ['definition_recognition', 'definition_selection', 'meaning_in_context'].includes(task.type)
      || (normSense && normCorrectText && (normCorrectText === normSense || normCorrectText.includes(normSense) || normSense.includes(normCorrectText)))
      || avgOptWords >= 4
    );

    // Deterministic seeded shuffle of options so user cannot memorize letter position
    const rawOpts = Array.isArray(task.options) ? task.options.map(o => ({ ...o, _wasCorrect: (task.correctOptionIds || []).includes(o.id) })) : [];
    let seed = 0;
    const seedStr = `${task.id || ''}:rehearsal:${targetWord}`;
    for (let s = 0; s < seedStr.length; s++) seed = ((seed * 31) + seedStr.charCodeAt(s)) >>> 0;
    for (let k = rawOpts.length - 1; k > 0; k--) {
      seed = ((seed * 1664525) + 1013904223) >>> 0;
      const swapIdx = seed % (k + 1);
      [rawOpts[k], rawOpts[swapIdx]] = [rawOpts[swapIdx], rawOpts[k]];
    }
    const keys = ['A', 'B', 'C', 'D', 'E', 'F'];
    const shuffledOptions = rawOpts.map((o, idx) => ({ id: keys[idx] || String(idx + 1), text: o.text }));
    const shuffledCorrectIds = rawOpts.map((o, idx) => (o._wasCorrect ? (keys[idx] || String(idx + 1)) : null)).filter(Boolean);

    const firstLetterCue = targetWord
      ? `${targetWord[0]}_____ (${targetWord.length} letters)`
      : '';
    const archivedExample = cleanVocab(task.archivedExample || '');
    const maskedExample = archivedExample && targetWord
      ? maskTargetWordInText(archivedExample, targetWord, '_____')
      : '';

    queue.push({
      taskId: task.id,
      sourceItemId: task.sourceItemId,
      target: targetWord,
      targetSense: cleanVocab(task.targetSense),
      archivedExample,
      optionsAreDefinitions,
      firstLetterCue,
      maskedExample,
      originalPrompt: task.prompt,
      options: shuffledOptions.length ? shuffledOptions : task.options,
      correctOptionIds: shuffledCorrectIds.length ? shuffledCorrectIds : task.correctOptionIds,
      priorWrongChoice: cleanVocab(attempt.selectedText || attempt.selectedOptionId)
    });
    if (queue.length >= maxItems) break;
  }

  return queue;
}

export function summarizeVocabularyPractice(tasks = [], attempts = []) {
  const validTasks = Array.isArray(tasks) ? tasks : [];
  const validAttempts = Array.isArray(attempts) ? attempts : [];
  const byTask = new Map();
  const retryByBaseId = new Map();
  for (const row of validAttempts) {
    if (!row || typeof row !== 'object') continue;
    const tid = cleanVocab(row.taskId || row.id);
    if (!tid) continue;
    const isRetry = Boolean(row.isDelayedRetry) || /__retry$/.test(tid);
    if (isRetry) {
      if (row.skipped) continue;
      if (row.selectedOptionId || typeof row.correct === 'boolean' || row.firstCheck != null) {
        const baseId = cleanVocab(row.originalTaskId || tid.replace(/__retry$/, '')) || tid;
        const passed = row.firstCheck != null ? Boolean(row.firstCheck.correct) : Boolean(row.correct);
        retryByBaseId.set(baseId, Boolean(retryByBaseId.get(baseId)) || passed);
      }
      continue;
    }
    if (!byTask.has(tid)) byTask.set(tid, row);
  }
  let answered = 0;
  let correctFirst = 0;
  let incorrectFirst = 0;
  let skipped = 0;
  let productionSubmitted = 0;
  let rehearsedCorrect = 0;
  const byTrack = {};
  const nonVocabMissedCodes = [];

  for (const task of validTasks) {
    const tr = task.knowledgeTrack || inferKnowledgeTrack(task.track || '', task.type || '', task.atomic_code || '');
    if (!byTrack[tr]) byTrack[tr] = { total: 0, answered: 0, correctFirst: 0, incorrectFirst: 0, skipped: 0, accuracy: 0 };
    byTrack[tr].total++;
    const attempt = byTask.get(task.id);
    if (!attempt) continue;
    if (attempt.skipped) {
      skipped++;
      byTrack[tr].skipped++;
      if (tr !== 'vocab') {
        nonVocabMissedCodes.push({
          id: task.id,
          atomic_code: task.atomic_code || null,
          knowledgeTrack: tr,
          type: task.type || '',
          target: task.target || '',
          selectedText: '',
          skipped: true
        });
      }
      continue;
    }
    if (attempt.selectedOptionId) {
      answered++;
      byTrack[tr].answered++;
      const firstCorrect = attempt.firstCheck != null
        ? Boolean(attempt.firstCheck.correct)
        : Boolean(attempt.correct);
      if (firstCorrect) {
        correctFirst++;
        byTrack[tr].correctFirst++;
      } else {
        incorrectFirst++;
        byTrack[tr].incorrectFirst++;
        if (tr !== 'vocab') {
          nonVocabMissedCodes.push({
            id: task.id,
            atomic_code: task.atomic_code || null,
            knowledgeTrack: tr,
            type: task.type || '',
            target: task.target || '',
            selectedText: cleanVocab(attempt.selectedText || ''),
            skipped: false
          });
        }
      }
    }
    if (cleanVocab(attempt.productionAnswer)) productionSubmitted++;
    if (attempt.rehearsalPassed) rehearsedCorrect++;
    if (typeof attempt.delayedRetryPassed === 'boolean' && !retryByBaseId.has(task.id)) {
      retryByBaseId.set(task.id, attempt.delayedRetryPassed);
    }
  }

  const delayedRetryTotal = retryByBaseId.size;
  let delayedRetryPassed = 0;
  for (const passed of retryByBaseId.values()) {
    if (passed) delayedRetryPassed++;
  }
  const accuracy = answered > 0 ? Math.round((correctFirst / answered) * 100) : 0;
  for (const st of Object.values(byTrack)) {
    st.accuracy = st.answered > 0 ? Math.round((st.correctFirst / st.answered) * 100) : 0;
  }

  return {
    total: validTasks.length,
    answered,
    correctFirst,
    incorrectFirst,
    accuracy,
    skipped,
    remaining: Math.max(0, validTasks.length - answered - skipped),
    productionSubmitted,
    rehearsedCorrect,
    delayedRetryTotal,
    delayedRetryPassed,
    byTrack,
    nonVocabMissedCodes,
    recognitionOnlyNotice: 'Tap-choice items and micro-rehearsal measure contextual recognition and short-term recovery only — they never auto-promote to independent mastery (K).'
  };
}

// ==========================================================================
// v19.6.0 Anti-Leak Pack Gate & In-Session Delayed Interleaving (3-4 items)
// ==========================================================================
export const HIDE_TARGET_HEADER_TYPES = Object.freeze([
  'contextual_cloze',
  'reverse_definition',
  'collocation_challenge',
  'confusable_words',
  'confusable_pair',
  'synonym_discrimination',
  'phrasal_verb_selection',
  'register_appropriateness',
  'morphology_derivation',
  'antonym_contrast',
  'idiom_in_context',
  'audio_word_recognition',
  'sentence_paraphrase_match',
  'word_choice',
  'meaning_to_word',
  'grammar_spot_fix',
  'clause_word_order',
  'article_quantifier_lock',
  'phonics_sound_check',
  'speaking_surgery_choice',
  'writing_red_light_fix'
]);

function escapeVocabRegex(s) {
  return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSingleWordInflectionPattern(word) {
  const w = String(word || '').trim().toLowerCase();
  if (!w) return '';
  const esc = escapeVocabRegex(w);
  if (!/^[a-z]{2,}$/.test(w)) return esc;
  const alts = [esc, `${esc}(?:s|es|ed|ing|er|est)`];
  if (w.length >= 3 && w.endsWith('e')) {
    const stem = escapeVocabRegex(w.slice(0, -1));
    if (w.endsWith('ee')) {
      alts.push(`${esc}d`);
    } else if (w.endsWith('ie')) {
      const ieStem = escapeVocabRegex(w.slice(0, -2));
      alts.push(`${ieStem}ying`, `${esc}d`, `${esc}s`);
    } else {
      alts.push(`${stem}(?:es|ed|ing|er|est)`);
    }
  } else if (w.length >= 3 && /[^aeiou]y$/.test(w)) {
    const stem = escapeVocabRegex(w.slice(0, -1));
    alts.push(`${stem}(?:ies|ied|ier|iest|ying)`);
  } else if (w.length >= 3 && /[aeiou][bcdfghjklmnpqrstvwxz]$/.test(w)) {
    const last = escapeVocabRegex(w[w.length - 1]);
    alts.push(`${esc}${last}(?:ed|ing|er|est)`);
  }
  return `(?:${alts.join('|')})`;
}

export function buildTargetInflectionRegex(target, flags = 'gi') {
  const clean = String(target || '').trim();
  if (!clean) return null;
  const parts = clean.split(/\s+/).filter(Boolean);
  const body = parts.length === 1
    ? buildSingleWordInflectionPattern(parts[0])
    : parts.map((part, idx) => (idx === 0 || idx === parts.length - 1)
        ? buildSingleWordInflectionPattern(part)
        : escapeVocabRegex(part)
      ).join('[\\s\\-]+');
  const lead = /^\w/.test(clean) ? '\\b' : '';
  const trail = /\w$/.test(clean) ? '\\b' : '';
  return new RegExp(`${lead}${body}${trail}`, flags);
}

export function matchesTargetWordOrInflection(text, target) {
  const hay = String(text || '').trim();
  const needle = String(target || '').trim();
  if (!hay || !needle) return false;
  if (hay.toLowerCase() === needle.toLowerCase()) return true;
  const re = buildTargetInflectionRegex(needle, 'i');
  return Boolean(re && re.test(hay));
}

export function maskTargetWordInText(text, target, replacement = '______') {
  const src = String(text || '');
  const re = buildTargetInflectionRegex(target, 'gi');
  if (!src || !re) return src;
  return src.replace(re, replacement);
}

export function checkVocabularyTaskLeak(task = {}) {
  const leaks = [];
  if (!task || typeof task !== 'object') return { hasLeak: false, leaks };
  const track = task.knowledgeTrack || inferKnowledgeTrack(task.track || '', task.type || '', task.atomic_code || '');
  if (track !== 'vocab') {
    return { hasLeak: false, shouldHideHeader: true, leaks };
  }
  const target = String(task.target || '').trim();
  if (!target) return { hasLeak: false, leaks };
  const options = Array.isArray(task.options) ? task.options : [];
  const optionHasTarget = options.some(o => matchesTargetWordOrInflection(o?.text, target));
  const promptStr = String(task.prompt || '');
  const exampleStr = String(task.archivedExample || task.example || '');
  const isMaskedType = HIDE_TARGET_HEADER_TYPES.includes(task.type) || optionHasTarget || /_{2,}/.test(promptStr);

  if (isMaskedType) {
    if (matchesTargetWordOrInflection(promptStr, target) && !/_{2,}/.test(promptStr)) {
      leaks.push(`Prompt directly exposes target word "${target}"`);
    }
    if (exampleStr && matchesTargetWordOrInflection(exampleStr, target)) {
      leaks.push(`archivedExample directly exposes target word "${target}"`);
    }
  }
  return {
    hasLeak: leaks.length > 0,
    shouldHideHeader: isMaskedType,
    leaks
  };
}

export function scheduleInSessionDelayedRetry(queue = [], currentIndex = 0, task = null, { delayGap = 3 } = {}) {
  const list = Array.isArray(queue) ? [...queue] : [];
  if (!task || !task.id) return list;
  const retryId = `${task.id}__retry`;
  if (list.some(item => item && item.id === retryId)) return list;
  const insertAt = Math.min(list.length, Math.max(currentIndex + 1, currentIndex + 1 + delayGap));
  const targetNorm = String(task.target || '').trim();
  const opts = Array.isArray(task.options) ? task.options : [];
  const optionsLeakTarget = Boolean(targetNorm && opts.some(o => matchesTargetWordOrInflection(o?.text, targetNorm)));
  const isWordToMeaningTask = !optionsLeakTarget && (
    ['meaning_match', 'definition_match', 'definition_recognition', 'synonym_match', 'context_meaning', 'contextual_inference'].includes(String(task.type || '').trim())
    || Boolean(task.antiSpoilerTransformed)
    || /choose\s+the\s+meaning\b/i.test(String(task.prompt || ''))
  );
  const maskedPrompt = targetNorm
    ? maskTargetWordInText(task.prompt || '', targetNorm, '______')
    : String(task.prompt || '');
  const retryTask = {
    ...task,
    id: retryId,
    isDelayedRetry: true,
    originalTaskId: task.id,
    typeLabel: '🔄 Delayed Echo · Miss Recovery',
    prompt: isWordToMeaningTask
      ? (String(task.prompt || '').replace(/"_{2,}"/g, `"${task.target || ''}"`) || `Choose the meaning that accurately matches "${task.target || ''}".`)
      : (task.archivedExample
          ? `Remember the word you missed earlier? Pick the word that fits this context: ${maskTargetWordInText(task.archivedExample, targetNorm, '______')}`
          : maskedPrompt)
  };
  list.splice(insertAt, 0, retryTask);
  return list;
}

export function parseVocabPromptParts(prompt = '') {
  const raw = String(prompt || '').trim();
  if (!raw) return { instruction: '', blocks: [] };

  // Pattern 1: Structured English labels (Meaning: / Definition: / Sentence: / Example: / Context:)
  const labelRe = /\b(Meaning|Definition|Sentence|Example|Context):\s*/gi;
  const matches = [...raw.matchAll(labelRe)];
  if (matches.length > 0) {
    const instruction = raw.slice(0, matches[0].index).trim();
    const blocks = [];
    for (let i = 0; i < matches.length; i++) {
      const key = matches[i][1].toLowerCase();
      const start = matches[i].index + matches[i][0].length;
      const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
      const text = raw.slice(start, end).trim();
      if (!text) continue;
      if (key === 'meaning' || key === 'definition') {
        blocks.push({ kind: 'meaning', label: key === 'definition' ? 'DEFINITION' : 'MEANING', text });
      } else {
        blocks.push({ kind: 'sentence', label: key === 'example' ? 'EXAMPLE' : 'SENTENCE', text });
      }
    }
    if (blocks.length > 0) return { instruction, blocks };
  }

  // Pattern 2: "Which word matches this English definition? <body...>" or "... Which one means: <body...>"
  const colonSplit = raw.match(/^(.+?(?:means|definition|sentence|example|词条|语境|释义)[:：])\s*(.+)$/i);
  if (colonSplit && colonSplit[2].trim()) {
    const inst = colonSplit[1].replace(/[:：]\s*$/, '').trim();
    const body = colonSplit[2].trim();
    const isSentence = /_{2,}|sentence|example|语境|词条/i.test(inst) || /_{2,}/.test(body);
    return {
      instruction: inst,
      blocks: [{ kind: isSentence ? 'sentence' : 'meaning', label: isSentence ? 'CONTEXT' : 'MEANING', text: body }]
    };
  }

  const qSplit = raw.match(/^([^?？]+[?？])\s+(.+)$/);
  if (qSplit && qSplit[2].trim()) {
    const inst = qSplit[1].trim();
    const body = qSplit[2].trim();
    const isSentence = /_{2,}/.test(body);
    return {
      instruction: inst,
      blocks: [{ kind: isSentence ? 'sentence' : 'meaning', label: isSentence ? 'CONTEXT' : 'DEFINITION', text: body }]
    };
  }

  return { instruction: '', blocks: [{ kind: 'plain', label: '', text: raw }] };
}


// v20.0.5: Post-answer Known-Word Micro-Gloss & Optional Look-Alike Diff
const BUILTIN_CONFUSABLE_GROUPS = [
  [
    { word: 'acquaintance', gloss: 'someone you know slightly' },
    { word: 'apprentice', gloss: 'learner in a skilled trade' }
  ],
  [
    { word: 'prophecy', gloss: 'prediction of the future' },
    { word: 'hypocrisy', gloss: 'saying one thing, doing another' }
  ],
  [
    { word: 'desolate', gloss: 'empty, bleak & lonely' },
    { word: 'defective', gloss: 'broken or faulty' },
    { word: 'dissolve', gloss: 'melt into liquid / end' }
  ],
  [
    { word: 'exempt', gloss: 'free from a rule or duty' },
    { word: 'excerpt', gloss: 'short part taken from a text' }
  ],
  [
    { word: 'bustle', gloss: 'busy, noisy movement' },
    { word: 'bristle', gloss: 'stiff hair / react angrily' },
    { word: 'hustle', gloss: 'push or move hurriedly' }
  ],
  [
    { word: 'staggered', gloss: 'walked unsteadily / shocked' },
    { word: 'swaggered', gloss: 'walked in a proud, boastful way' }
  ],
  [
    { word: 'strand', gloss: 'thin thread / leave stuck' },
    { word: 'stride', gloss: 'long, confident step' },
    { word: 'stranded', gloss: 'stuck with no way to leave' }
  ],
  [
    { word: 'tread', gloss: 'step carefully on something' },
    { word: 'thread', gloss: 'thin string for sewing' },
    { word: 'treat', gloss: 'act toward / medical care' }
  ],
  [
    { word: 'emerge', gloss: 'come out into view' },
    { word: 'immerse', gloss: 'dip deeply into water or study' }
  ],
  [
    { word: 'adapt', gloss: 'adjust to new conditions' },
    { word: 'adopt', gloss: 'take on as your own' }
  ],
  [
    { word: 'complement', gloss: 'complete or go well with' },
    { word: 'compliment', gloss: 'polite praise' }
  ],
  [
    { word: 'elicit', gloss: 'draw out a reply or reaction' },
    { word: 'illicit', gloss: 'illegal or forbidden' }
  ],
  [
    { word: 'eminent', gloss: 'famous and respected' },
    { word: 'imminent', gloss: 'about to happen very soon' }
  ],
  [
    { word: 'discrete', gloss: 'separate and distinct' },
    { word: 'discreet', gloss: 'careful and private' }
  ],
  [
    { word: 'stationary', gloss: 'not moving, standing still' },
    { word: 'stationery', gloss: 'paper, pens & office supplies' }
  ],
  [
    { word: 'principal', gloss: 'main / school head' },
    { word: 'principle', gloss: 'basic rule or moral belief' }
  ],
  [
    { word: 'affect', gloss: 'influence or change (verb)' },
    { word: 'effect', gloss: 'result or outcome (noun)' }
  ],
  [
    { word: 'allusion', gloss: 'indirect hint or reference' },
    { word: 'illusion', gloss: 'false visual trick or belief' }
  ],
  [
    { word: 'censure', gloss: 'formal strong criticism' },
    { word: 'censor', gloss: 'block or cut sensitive content' }
  ],
  [
    { word: 'dissipate', gloss: 'fade away gradually' },
    { word: 'participate', gloss: 'take part in an activity' }
  ],
  [
    { word: 'pervade', gloss: 'spread through every part' },
    { word: 'persuade', gloss: 'convince someone to agree' },
    { word: 'evade', gloss: 'escape or avoid cleverly' }
  ],
  [
    { word: 'repatriate', gloss: 'send back to home country' },
    { word: 'perpetuate', gloss: 'keep something going forever' }
  ],
  [
    { word: 'render', gloss: 'cause to become / provide' },
    { word: 'tender', gloss: 'soft, gentle / formal offer' },
    { word: 'vendor', gloss: 'person or shop selling goods' }
  ],
  [
    { word: 'rustle', gloss: 'soft dry leaf/paper sound' },
    { word: 'tussle', gloss: 'short rough struggle' }
  ],
  [
    { word: 'scramble', gloss: 'rush or climb hurriedly' },
    { word: 'scribble', gloss: 'write quickly and messily' }
  ],
  [
    { word: 'cater', gloss: 'provide food or service for' },
    { word: 'crater', gloss: 'large bowl-shaped hole' }
  ],
  [
    { word: 'lumber', gloss: 'cut wood / move heavily' },
    { word: 'slumber', gloss: 'calm, deep sleep' }
  ],
  [
    { word: 'foraging', gloss: 'searching widely for food' },
    { word: 'forging', gloss: 'shaping metal / faking a copy' }
  ],
  [
    { word: 'incentive', gloss: 'reward that motivates action' },
    { word: 'inventive', gloss: 'creative and original' }
  ],
  [
    { word: 'induce', gloss: 'cause or persuade to happen' },
    { word: 'deduce', gloss: 'figure out from clues' },
    { word: 'reduce', gloss: 'make smaller or less' }
  ],
  [
    { word: 'chronic', gloss: 'lasting a long time' },
    { word: 'chronicle', gloss: 'written record of events in order' }
  ],
  [
    { word: 'surge', gloss: 'sudden strong rise or wave' },
    { word: 'purge', gloss: 'remove unwanted things cleanly' }
  ],
  [
    { word: 'stall', gloss: 'stop or delay progress' },
    { word: 'stroll', gloss: 'walk slowly and casually' }
  ],
  [
    { word: 'warp', gloss: 'bend or twist out of shape' },
    { word: 'wrap', gloss: 'cover or fold around' }
  ],
  [
    { word: 'dock', gloss: 'platform where ships load' },
    { word: 'deck', gloss: 'floor of a ship' }
  ],
  [
    { word: 'ferry', gloss: 'boat carrying people across water' },
    { word: 'fairy', gloss: 'tiny magical storybook creature' },
    { word: 'fury', gloss: 'wild, intense anger' }
  ],
  [
    { word: 'pier', gloss: 'walkway built out over water' },
    { word: 'peer', gloss: 'equal in age/status / look closely' }
  ],
  [
    { word: 'juvenile', gloss: 'young, not yet grown-up' },
    { word: 'jovial', gloss: 'cheerful and friendly' }
  ],
  [
    { word: 'trail', gloss: 'country path / track left behind' },
    { word: 'trial', gloss: 'court hearing / test run' }
  ],
  [
    { word: 'ware', gloss: 'made goods like pottery' },
    { word: 'wary', gloss: 'careful and suspicious of danger' }
  ],
  [
    { word: 'gust', gloss: 'sudden brief rush of wind' },
    { word: 'gist', gloss: 'main point or core idea' }
  ],
  [
    { word: 'portable', gloss: 'easy to carry around' },
    { word: 'potable', gloss: 'safe to drink' }
  ],
  [
    { word: 'confidential', gloss: 'kept secret and private' },
    { word: 'confident', gloss: 'sure of your own ability' }
  ],
  [
    { word: 'excessive', gloss: 'too much, beyond normal' },
    { word: 'exclusive', gloss: 'limited to a select group' }
  ],
  [
    { word: 'antique', gloss: 'valuable old collectible' },
    { word: 'antic', gloss: 'playful or silly trick' }
  ],
  [
    { word: 'sting', gloss: 'sharp sudden pain or bite' },
    { word: 'sling', gloss: 'strap for carrying or throwing' }
  ]
];

const BUILTIN_GLOSS_BY_WORD = new Map();
for (const group of BUILTIN_CONFUSABLE_GROUPS) {
  for (const item of group) {
    BUILTIN_GLOSS_BY_WORD.set(normVocab(item.word), item.gloss);
  }
}

export function compressEnglishGloss(definition = '') {
  let s = cleanVocab(definition);
  if (!s) return '';
  s = s.replace(/^(?:to\s+cause\s+someone\s+or\s+something\s+to\s+|relating\s+to\s+|a\s+person\s+who\s+|a\s+thing\s+that\s+|able\s+to\s+be\s+|intended\s+to\s+be\s+|to\s+|a\s+|an\s+|the\s+)/i, '');
  s = s.split(/[;.]/)[0].trim();
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length > 12) s = words.slice(0, 12).join(' ');
  // Strip any dangling conjunction/preposition/article at the end so gloss always reads completely
  while (/\s+(?:or|and|of|to|with|in|on|for|by|as|at|the|a|an|that|which|who)$/i.test(s)) {
    s = s.replace(/\s+(?:or|and|of|to|with|in|on|for|by|as|at|the|a|an|that|which|who)$/i, '').trim();
  }
  s = s.replace(/[,:;/-]+$/, '').trim();
  return s;
}

export function resolveOptionMicroGloss(opt, task, archiveWords = []) {
  if (!opt || typeof opt !== 'object') return '';
  const text = cleanVocab(opt.text || '');
  if (!text || text.split(/\s+/).length > 4) return '';
  if (cleanVocab(opt.gloss || '')) return cleanVocab(opt.gloss);
  const key = normVocab(text);
  if (BUILTIN_GLOSS_BY_WORD.has(key)) return BUILTIN_GLOSS_BY_WORD.get(key);
  const arch = Array.isArray(archiveWords) ? archiveWords : [];
  const hit = arch.find((row) => normVocab(row?.target || row?.word || '') === key);
  if (hit) {
    if (cleanVocab(hit.gloss_en || hit.gloss || '')) return cleanVocab(hit.gloss_en || hit.gloss);
    const compressed = compressEnglishGloss(hit.definition_en || hit.definitionEn || hit.target_sense || hit.targetSense || '');
    if (compressed) return compressed;
  }
  if (task && normVocab(task.target || '') === key && cleanVocab(task.targetSense || '')) {
    return compressEnglishGloss(task.targetSense);
  }
  return '';
}

function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[n];
}

export function findLookAlikeWords(task, archiveWords = []) {
  const target = cleanVocab(task?.target || '');
  const targetKey = normVocab(target);
  if (!targetKey || targetKey.length < 3) return [];
  const out = [];
  const seen = new Set([targetKey]);
  const pushEntry = (word, gloss = '', diffHint = '', source = 'builtin') => {
    const w = cleanVocab(word);
    const k = normVocab(w);
    if (!k || seen.has(k)) return;
    seen.add(k);
    out.push({ word: w, gloss: cleanVocab(gloss), diffHint: cleanVocab(diffHint), source });
  };

  // 1. Pack-curated lookalikes
  for (const item of (Array.isArray(task?.lookalikes) ? task.lookalikes : [])) {
    pushEntry(item.word, item.gloss, item.diffHint, 'pack');
  }

  // 2. Built-in high-value IELTS & learner confusables
  for (const group of BUILTIN_CONFUSABLE_GROUPS) {
    if (group.some((item) => normVocab(item.word) === targetKey || (targetKey.length >= 5 && normVocab(item.word).startsWith(targetKey.slice(0, 5)) && Math.abs(item.word.length - targetKey.length) <= 3))) {
      for (const item of group) {
        if (normVocab(item.word) !== targetKey) {
          pushEntry(item.word, item.gloss, '', 'curated');
        }
      }
    }
  }

  // 3. Dynamic orthographic similarity against current pack archive
  const arch = Array.isArray(archiveWords) ? archiveWords : [];
  const scored = [];
  for (const row of arch) {
    const w = cleanVocab(row?.target || row?.word || '');
    const k = normVocab(w);
    if (!k || seen.has(k) || k.includes(' ') || Math.abs(k.length - targetKey.length) > 3) continue;
    const dist = editDistance(targetKey, k);
    const maxLen = Math.max(targetKey.length, k.length);
    const sim = 1 - dist / maxLen;
    const sameStart = k.slice(0, 2) === targetKey.slice(0, 2);
    const sameEnd = k.slice(-2) === targetKey.slice(-2);
    if ((sim >= 0.5 && (sameStart || sameEnd)) || sim >= 0.62) {
      scored.push({
        word: w,
        gloss: cleanVocab(row.gloss_en || row.gloss || '') || compressEnglishGloss(row.definition_en || row.definitionEn || row.target_sense || row.targetSense || ''),
        sim
      });
    }
  }
  scored.sort((a, b) => b.sim - a.sim);
  for (const s of scored.slice(0, 3)) {
    pushEntry(s.word, s.gloss, '', 'archive');
  }
  return out.slice(0, 4);
}

export function highlightLookAlikeDiff(baseWord = '', otherWord = '') {
  const a = String(baseWord || '');
  const b = String(otherWord || '');
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  let prefix = 0;
  while (prefix < al.length && prefix < bl.length && al[prefix] === bl[prefix]) prefix++;
  let suffix = 0;
  while (
    suffix < al.length - prefix &&
    suffix < bl.length - prefix &&
    al[al.length - 1 - suffix] === bl[bl.length - 1 - suffix]
  ) {
    suffix++;
  }
  const segs = [];
  if (prefix > 0) segs.push({ text: b.slice(0, prefix), diff: false });
  const midEnd = b.length - suffix;
  if (midEnd > prefix) segs.push({ text: b.slice(prefix, midEnd), diff: true });
  if (suffix > 0) segs.push({ text: b.slice(midEnd), diff: false });
  return segs.length ? segs : [{ text: b, diff: false }];
}


export function hydrateDailyPackVocab(dailyPack) {
  if (!dailyPack || typeof dailyPack !== 'object') return dailyPack;
  const tasks = Array.isArray(dailyPack.vocabularyPractice) ? dailyPack.vocabularyPractice : [];
  if (!tasks.length) return dailyPack;
  const needsHydrate = tasks.some(t => t && (!t.ipa || !t.secondExample || !(Array.isArray(t.wakeupDialogues) && t.wakeupDialogues.length)));
  if (!needsHydrate) return dailyPack;

  const byId = new Map();
  const byTarget = new Map();
  const registerRow = (row) => {
    if (!row || typeof row !== 'object') return;
    const id = cleanVocab(row.id || row.source_item_id || row.sourceItemId || '');
    const target = cleanVocab(row.target || row.word || '').toLowerCase();
    if (id && !byId.has(id)) byId.set(id, row);
    if (target && !byTarget.has(target)) byTarget.set(target, row);
  };

  // Source 1: sourcePack.raw (if still present before load() clears it)
  try {
    const rawStr = dailyPack.sourcePack?.raw;
    if (typeof rawStr === 'string' && rawStr.trim().startsWith('{')) {
      const parsed = JSON.parse(rawStr);
      const rawVp = parsed.vocabulary_practice || parsed.vocabularyPractice || [];
      if (Array.isArray(rawVp)) rawVp.forEach(registerRow);
      const rawArchive = parsed.original_word_archive || parsed.originalWordArchive || [];
      if (Array.isArray(rawArchive)) rawArchive.forEach(registerRow);
    }
  } catch {}

  // Source 2: originalWordArchive (persisted in localStorage)
  if (Array.isArray(dailyPack.originalWordArchive)) {
    dailyPack.originalWordArchive.forEach(registerRow);
  }

  let changed = false;
  const hydrated = tasks.map((task) => {
    if (!task || typeof task !== 'object') return task;
    const match = byId.get(cleanVocab(task.id || ''))
      || byId.get(cleanVocab(task.sourceItemId || ''))
      || byTarget.get(cleanVocab(task.target || '').toLowerCase());
    if (!match) return task;
    const next = { ...task };
    if (!next.ipa) {
      const ipa = cleanVocab(match.ipa || match.usIpa || match.us_ipa || match.phonetic || match.pronunciation || '');
      if (ipa) { next.ipa = ipa; changed = true; }
    }
    if (!next.secondExample) {
      const sec = cleanVocab(match.second_example || match.secondExample || '');
      if (sec) { next.secondExample = sec; changed = true; }
    }
    if (!(Array.isArray(next.wakeupDialogues) && next.wakeupDialogues.length)) {
      const rawDlgs = match.wakeup_dialogues || match.wakeupDialogues || match.dialogues;
      if (Array.isArray(rawDlgs) && rawDlgs.length) {
        const cleaned = rawDlgs.slice(0, 2).map((d) => ({
          title: cleanVocab(d?.title || ''),
          lines: (Array.isArray(d?.lines) ? d.lines : [])
            .map((ln) => ({
              speaker: cleanVocab(ln?.speaker || ''),
              gender: cleanVocab(ln?.gender || ''),
              text: cleanVocab(ln?.text || ''),
            }))
            .filter((ln) => ln.text),
        })).filter((d) => d.lines.length);
        if (cleaned.length) { next.wakeupDialogues = cleaned; changed = true; }
      }
    }
    return next;
  });

  return changed ? { ...dailyPack, vocabularyPractice: hydrated } : dailyPack;
}
