// YanDao v20.2.0 — Post-Reading Word Harvest Bridge
// Bridges "tapped word while reading" -> "next-day SRS" via:
//   1. Single-shot immediate original-sentence cloze retrieval + feedback (fast consolidation)
//   2. Phonological binding (spoken word + source sentence audio)
//   3. 3-way triage (🔥 Test Tomorrow / 👁️ Passive Only / 🗑️ Skip) to prevent SRS bloat & semantic interference

export const HARVEST_TRIAGE_TIERS = [
  {
    id: 'promote',
    label: '🔥 Test Tomorrow',
    shortLabel: 'Test Tomorrow',
    desc: 'Add to tomorrow\'s pack for targeted quiz practice'
  },
  {
    id: 'passive',
    label: '👁️ Passive Only',
    shortLabel: 'Passive Only',
    desc: 'Keep in vocabulary list without queuing tomorrow\'s quiz'
  },
  {
    id: 'drop',
    label: '🗑️ Skip',
    shortLabel: 'Skip',
    desc: 'Already known or proper noun — hide from future harvest'
  }
];

function escapeRegExp(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Blank out the target word inside its exact reading sentence for zero-typing contextual cloze recall.
 */
export function buildContextualCloze(sentence, word) {
  const cleanSent = String(sentence || '').replace(/\s+/g, ' ').trim();
  const cleanWord = String(word || '').trim();
  if (!cleanSent) return cleanWord ? `______ (${cleanWord.length} letters)` : '';
  if (!cleanWord) return cleanSent;
  const re = new RegExp(`\\b${escapeRegExp(cleanWord)}\\b`, 'gi');
  if (re.test(cleanSent)) {
    return cleanSent.replace(re, '______');
  }
  // Fallback: substring match for hyphenated/inflected forms
  const looseRe = new RegExp(escapeRegExp(cleanWord), 'i');
  if (looseRe.test(cleanSent)) {
    return cleanSent.replace(looseRe, '______');
  }
  return `${cleanSent} [______]`;
}

/**
 * Resolve an offline English gloss/definition if present in the current pack archive or vocab list.
 */
export function resolveHarvestOfflineGloss(word, { archive = [], vocabPractice = [], items = [] } = {}) {
  const target = String(word || '').trim().toLowerCase();
  if (!target) return '';

  if (Array.isArray(archive)) {
    for (const row of archive) {
      const expr = String(row?.expression || row?.word || row?.target || '').trim().toLowerCase();
      if (expr === target) {
        const sense = String(row?.senseEn || row?.sense_en || row?.definitionEn || row?.definition || row?.gloss || '').trim();
        if (sense) return sense;
      }
    }
  }
  if (Array.isArray(vocabPractice)) {
    for (const row of vocabPractice) {
      const expr = String(row?.target || row?.word || '').trim().toLowerCase();
      if (expr === target) {
        const sense = String(row?.targetSense || row?.target_sense || row?.cue || row?.meaning || '').trim();
        if (sense) return sense;
      }
    }
  }
  if (Array.isArray(items)) {
    for (const row of items) {
      const expr = String(row?.target || row?.word || '').trim().toLowerCase();
      if (expr === target) {
        const sense = String(row?.definitionEn || row?.cue || '').trim();
        if (sense) return sense;
      }
    }
  }
  return '';
}

/**
 * Build a single Word Harvest Bridge card for a reading mark.
 */
export function normalizeHarvestTier(tier) {
  const clean = String(tier || '').trim().toLowerCase();
  if (clean === 'add' || clean === 'active' || clean === 'promote') return 'promote';
  if (clean === 'passive' || clean === 'drop') return clean;
  return 'pending';
}

export function buildHarvestCard(mark, { archive = [], vocabPractice = [], items = [] } = {}) {
  if (!mark) return null;
  const word = String(mark.wordText || mark.word || '').trim();
  const originalSentence = String(mark.originalSentence || '').replace(/\s+/g, ' ').trim();
  const clozedSentence = buildContextualCloze(originalSentence, word);
  const senseEn = resolveHarvestOfflineGloss(word, { archive, vocabPractice, items });
  const triage = normalizeHarvestTier(mark.harvestTier);
  return {
    markId: mark.id,
    word,
    originalSentence,
    clozedSentence,
    senseEn,
    savedGloss: mark.savedGloss || null,
    triage,
    recalled: typeof mark.harvestRecalled === 'boolean' ? mark.harvestRecalled : null,
    harvestedAt: mark.harvestedAt || null
  };
}

/**
 * Summarize harvest progress for a reading article's marked words.
 */
export function summarizeHarvestProgress(marks = []) {
  const list = Array.isArray(marks) ? marks : [];
  let pending = 0;
  let promoted = 0;
  let passive = 0;
  let dropped = 0;
  let recalledCount = 0;

  for (const m of list) {
    const tier = normalizeHarvestTier(m?.harvestTier);
    if (tier === 'promote') promoted++;
    else if (tier === 'passive') passive++;
    else if (tier === 'drop') dropped++;
    else pending++;
    if (m?.harvestRecalled === true) recalledCount++;
  }
  const total = list.length;
  const harvested = total - pending;
  return {
    total,
    harvested,
    pending,
    promoted,
    passive,
    dropped,
    recalledCount,
    completed: total > 0 && pending === 0
  };
}

/**
 * Filter reading marks for tomorrow's learning pack generation:
 * excludes explicitly dropped or passive-only words while preserving legacy untriaged marks.
 */
export function filterMarksForTomorrowPack(marks = []) {
  return (Array.isArray(marks) ? marks : []).filter(m => {
    const tier = normalizeHarvestTier(m?.harvestTier);
    if (tier === 'drop' || tier === 'passive') return false;
    return true;
  });
}

/**
 * Split a sentence into segments highlighting the target word (typographic enhancement).
 */
export function splitSentenceWithHighlight(sentence, word) {
  const cleanSent = String(sentence || '').replace(/\s+/g, ' ').trim();
  const cleanWord = String(word || '').trim();
  if (!cleanSent) return [];
  if (!cleanWord) return [{ text: cleanSent, highlight: false }];
  let re = new RegExp(`(\\b${escapeRegExp(cleanWord)}\\b)`, 'gi');
  if (!re.test(cleanSent)) {
    re = new RegExp(`(${escapeRegExp(cleanWord)})`, 'gi');
  }
  const parts = cleanSent.split(re).filter(Boolean);
  return parts.map(part => ({
    text: part,
    highlight: part.toLowerCase() === cleanWord.toLowerCase()
  }));
}

/**
 * Build deterministic 3-option contextual quiz choices (target + 2 distractors) for zero-typing evaluation.
 */
export function buildHarvestQuizOptions(targetWord, { marks = [], archive = [], vocabPractice = [] } = {}) {
  const target = String(targetWord || '').trim();
  if (!target) return [];
  const lowerTarget = target.toLowerCase();
  const pool = [];
  const pushCandidate = (w) => {
    const clean = String(w || '').trim();
    if (!clean || clean.toLowerCase() === lowerTarget) return;
    if (!pool.some(x => x.toLowerCase() === clean.toLowerCase())) pool.push(clean);
  };
  for (const m of (Array.isArray(marks) ? marks : [])) pushCandidate(m?.wordText || m?.word);
  for (const v of (Array.isArray(vocabPractice) ? vocabPractice : [])) pushCandidate(v?.target || v?.word);
  for (const a of (Array.isArray(archive) ? archive : [])) pushCandidate(a?.expression || a?.word || a?.target);

  if (pool.length < 2) return [target];
  // Deterministic hash pick based on target word so re-renders keep option order stable
  let seed = 0;
  for (let i = 0; i < lowerTarget.length; i++) seed = (seed * 31 + lowerTarget.charCodeAt(i)) >>> 0;
  const d1 = pool[seed % pool.length];
  const rest = pool.filter(w => w.toLowerCase() !== d1.toLowerCase());
  const d2 = rest[(seed + 7) % rest.length];
  const trio = [target, d1, d2];
  // Deterministic rotation so target is not always option 0
  const shift = seed % 3;
  return [trio[shift], trio[(shift + 1) % 3], trio[(shift + 2) % 3]];
}

/**
 * Build an English-only Band 7.0+ prompt returning meaning, 3-4 natural collocation phrases,
 * and 2 plausible wrong-collocation traps for a real anti-spoiler Step 2 usage quiz.
 */
export function buildHarvestAiGlossPrompt(word, sentence) {
  const w = String(word || '').trim();
  return [
    `Explain the English word "${w}" strictly in the context of this sentence:`,
    `"${String(sentence || '').trim()}"`,
    'Reply in EXACTLY 5 short lines (no markdown bullets, no extra prose):',
    'ZH: <concise 3-6 word plain-English takeaway>',
    'EN: <concise plain-English meaning in this sentence, max 14 words>',
    'PHRASES: <3 to 4 natural high-frequency collocations/phrases using this word, separated by " | ">',
    'TRAP1: <1 plausible but unnatural/wrong collocation using this word (e.g. wrong verb/noun partner)>',
    'TRAP2: <1 second plausible but unnatural/wrong collocation using this word>'
  ].join('\n');
}

/**
 * Parse AI gloss response into { zh, en, chunk, phrases, traps }.
 * Preserves zh/en/chunk keys for full backward compatibility with v20.4.x tests.
 */
export function parseHarvestAiGlossResponse(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return null;
  const pick = (prefix) => {
    const m = txt.match(new RegExp(`^\\s*${prefix}\\s*[:：]\\s*(.+)$`, 'im'));
    return m ? m[1].replace(/^["'`*]+|["'`*]+$/g, '').trim() : '';
  };
  const zh = pick('ZH');
  const en = pick('EN');
  const rawPhrases = pick('PHRASES');
  const legacyChunk = pick('CHUNK');
  const phrases = rawPhrases
    ? rawPhrases.split(/\s*[|｜;；]\s*/).map(s => s.replace(/^["'`*•\-\d.]+\s*/, '').trim()).filter(Boolean).slice(0, 4)
    : (legacyChunk ? [legacyChunk] : []);
  const chunk = legacyChunk || phrases[0] || '';
  const traps = [pick('TRAP1'), pick('TRAP2')].filter(Boolean);
  if (zh || en || phrases.length) {
    const res = { zh, en, chunk };
    if (rawPhrases || traps.length) { res.phrases = phrases; res.traps = traps; }
    return res;
  }
  const firstLine = txt.split(/\r?\n/).map(s => s.trim()).filter(Boolean)[0] || '';
  return firstLine ? { zh: firstLine.slice(0, 80), en: '', chunk: '' } : null;
}

/**
 * Build a REAL anti-spoiler Step-2 usage quiz (never blanks out the target word you just read!).
 * Mode 1 ('collocation'): Pick the only natural collocation using the target word vs 2 traps.
 * Mode 2 ('paraphrase'): Pick the true contextual English meaning vs 2 real distractor definitions.
 * Returns null only if neither phrases+traps nor >=2 distractor definitions exist.
 */
export function buildHarvestUsageQuiz(card, { marks = [], archive = [], vocabPractice = [] } = {}) {
  if (!card || !card.word) return null;
  const target = String(card.word).trim();
  const lowerTarget = target.toLowerCase();
  const sg = card.savedGloss && typeof card.savedGloss === 'object' ? card.savedGloss : {};
  const phrases = Array.isArray(sg.phrases) ? sg.phrases.filter(Boolean) : (sg.chunk ? [sg.chunk] : []);
  const traps = Array.isArray(sg.traps) ? sg.traps.filter(Boolean) : [];

  let seed = 0;
  for (let i = 0; i < lowerTarget.length; i++) seed = (seed * 31 + lowerTarget.charCodeAt(i)) >>> 0;

  // Priority 1: Natural Collocation Discrimination (prefer a NEW phrase from phrases[1] if available!)
  if (phrases.length >= 1 && traps.length >= 2) {
    const correctPhrase = phrases.length >= 2 ? phrases[1] : phrases[0];
    const trio = [
      { text: correctPhrase, correct: true },
      { text: traps[0], correct: false },
      { text: traps[1], correct: false }
    ];
    const shift = seed % 3;
    return {
      mode: 'collocation',
      prompt: `Collocation Check: Which phrase pairs most naturally with "${target}"?`, 
      correctText: correctPhrase,
      options: [trio[shift], trio[(shift + 1) % 3], trio[(shift + 2) % 3]]
    };
  }

  // Priority 2: Offline Contextual Paraphrase Discrimination (works 100% offline!)
  const correctMeaning = String(sg.en || card.senseEn || '').trim();
  if (correctMeaning) {
    const distractors = [];
    const pushDef = (w, def) => {
      const cleanW = String(w || '').trim().toLowerCase();
      const cleanD = String(def || '').trim();
      if (!cleanD || cleanW === lowerTarget) return;
      if (cleanD.toLowerCase() === correctMeaning.toLowerCase()) return;
      if (!distractors.some(x => x.toLowerCase() === cleanD.toLowerCase())) distractors.push(cleanD);
    };
    for (const m of (Array.isArray(marks) ? marks : [])) {
      pushDef(m?.wordText || m?.word, m?.savedGloss?.en);
    }
    for (const v of (Array.isArray(vocabPractice) ? vocabPractice : [])) {
      pushDef(v?.target || v?.word, v?.targetSense || v?.target_sense || v?.cue);
    }
    for (const a of (Array.isArray(archive) ? archive : [])) {
      pushDef(a?.expression || a?.word || a?.target, a?.senseEn || a?.sense_en || a?.definitionEn || a?.gloss);
    }
    if (distractors.length >= 2) {
      const d1 = distractors[seed % distractors.length];
      const rest = distractors.filter(x => x.toLowerCase() !== d1.toLowerCase());
      const d2 = rest[(seed + 5) % rest.length];
      const trio = [
        { text: correctMeaning, correct: true },
        { text: d1, correct: false },
        { text: d2, correct: false }
      ];
      const shift = seed % 3;
      return {
        mode: 'paraphrase',
        prompt: `Contextual Meaning: Which English definition best fits "${target}" in this sentence?`, 
        correctText: correctMeaning,
        options: [trio[shift], trio[(shift + 1) % 3], trio[(shift + 2) % 3]]
      };
    }
  }
  return null;
}
