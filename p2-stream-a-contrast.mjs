/**
 * p2-stream-a-contrast.mjs (v22.11.1)
 * Universal Stream A Side-by-Side Contrastive Surgery Engine.
 *
 * Unifies wrong-vs-right contrastive surgery across Stages 1, 2, 3, 5, 6, and 7:
 *  - Computes clean word-level (sentences/phrases) and char-level (spelling slips) LCS diffs
 *  - Zero strikethroughs (soft rose highlight on wrong tokens, emerald highlight on upgraded tokens)
 *  - Auto-links explicit sideBySideSurgery, live user slips, persisted streamAQueue, and built-in
 *    multi-dimension Stream A contrast bank (grammar, collocation, spelling, pronunciation, speaking, writing)
 */

export const CONTRAST_DIMENSION_LABELS = Object.freeze({
  vocab: 'Vocab Contrast',
  spelling: 'Spelling Surgery',
  grammar: 'Grammar Surgery',
  collocation: 'Collocation Surgery',
  pronunciation: 'Pronunciation Surgery',
  speaking: 'Speaking Surgery',
  writing: 'Writing Surgery',
  listening: 'Listening Contrast'
});

/**
 * Curated multi-dimension Stream A contrast bank aligned with Caleb's verified recurring slips.
 * Zero CJK, zero strikethroughs, pure English high-ROI contrasts.
 */
export const BUILTIN_STREAM_A_CONTRAST_BANK = Object.freeze([
  {
    atomicCode: 'C012',
    dimension: 'collocation',
    keys: ['dwell', 'dwell on', 'steady progress'],
    original: 'Do not dwell at yesterday\'s mistake; focus on making hard progress.',
    upgraded: 'Do not dwell on yesterday\'s mistake; focus on making steady progress.',
    fixCue: 'Always pair "dwell on" (never at/to) and "make steady progress".'
  },
  {
    atomicCode: 'W010',
    dimension: 'writing',
    keys: ['however', 'therefore', 'semicolon'],
    original: 'The price dropped sharply, however, his capacity kept profits steady.',
    upgraded: 'The price dropped sharply; however, his capacity kept profits steady.',
    fixCue: 'Put a semicolon (;) before "however/therefore" between two independent clauses.'
  },
  {
    atomicCode: 'W009',
    dimension: 'writing',
    keys: ['every day', 'everyday'],
    original: 'I practice speaking English everyday to improve my every day routine.',
    upgraded: 'I practice speaking English every day to improve my everyday routine.',
    fixCue: '"every day" (2 words) = each day (adverb); "everyday" (1 word) = ordinary (adjective).'
  },
  {
    atomicCode: 'C031',
    dimension: 'collocation',
    keys: ['research', 'conduct research', 'make research'],
    original: 'Universities should make more research on clean energy.',
    upgraded: 'Universities should conduct more research on clean energy.',
    fixCue: 'Never say "make research" — use "conduct research" or "do research".'
  },
  {
    atomicCode: 'C032',
    dimension: 'collocation',
    keys: ['plateau', 'hit a plateau', 'met a plateau'],
    original: 'Many learners met a plateau after reaching an intermediate level.',
    upgraded: 'Many learners hit a plateau after reaching an intermediate level.',
    fixCue: 'Use "hit a plateau" or "reach a plateau" (never "meet a plateau").'
  },
  {
    atomicCode: 'V094-A',
    dimension: 'collocation',
    keys: ['reform', 'conform', 'mitigate the system'],
    original: 'Officials were reluctant to mitigate the old system.',
    upgraded: 'Officials were reluctant to reform the old system.',
    fixCue: 'Use "reform a system" (improve it) vs. "mitigate a risk/harm" (reduce damage).'
  },
  {
    atomicCode: 'G007',
    dimension: 'grammar',
    keys: ['not only', 'inversion'],
    original: 'Not only reviewing mistakes saved time, but also built confidence.',
    upgraded: 'Not only did reviewing mistakes save time, but it also built confidence.',
    fixCue: 'Invert right after "Not only" (Not only did + subject + base verb).'
  },
  {
    atomicCode: 'VLOG_07',
    dimension: 'speaking',
    keys: ['even though', 'although'],
    original: 'Even though the veteran sellers offered a deal, but he refused.',
    upgraded: 'Even though the veteran sellers offered a deal, he refused.',
    fixCue: 'Never pair "Even though / Although" with "but" in the same sentence.'
  },
  {
    atomicCode: 'G019',
    dimension: 'grammar',
    keys: ['flu', 'the flu', 'adequate'],
    original: 'After I caught a flu, I decided to get enoughly rest.',
    upgraded: 'After I caught the flu, I decided to get adequate rest.',
    fixCue: 'Use "catch the flu" (with "the") and "get adequate rest".'
  },
  {
    atomicCode: 'SP_WEB_02',
    dimension: 'spelling',
    keys: ['capacity', 'copacity'],
    original: 'copacity',
    upgraded: 'capacity',
    fixCue: 'Starts with "cap-" (like "cap" / container), not "cop-".'
  },
  {
    atomicCode: 'W008-A',
    dimension: 'pronunciation',
    keys: ['parallel'],
    original: 'pa-RAL-lel (mid stress) / parralel',
    upgraded: 'PA-ruh-lel (first-syllable stress) · parallel',
    fixCue: 'Stress the 1st syllable (PA-ruh-lel); double "l" is in the middle, single "l" at the end.'
  },
  {
    atomicCode: 'FSRS_03-A',
    dimension: 'vocab',
    keys: ['revert', 'invert', 'reverse'],
    original: 'He inverted back to his old habit when stressed.',
    upgraded: 'He reverted to his old habit when stressed.',
    fixCue: '"revert to" = slip back to an earlier state; "invert" = flip upside down; "reverse" = go backward.'
  },
  {
    atomicCode: 'G024',
    dimension: 'grammar',
    keys: ['doubled', 'was doubled', 'positively'],
    original: 'Output was doubled after we started to talk more positive.',
    upgraded: 'Output doubled after we started to speak more positively.',
    fixCue: 'Ergative "double" needs no passive; modify verbs with adverb "-ly" ("positively").'
  },
  {
    atomicCode: 'V_WEB_04',
    dimension: 'vocab',
    keys: ['concede', 'impede', 'eliminate'],
    original: 'Rivals tried to eliminate his progress, yet he never conceded control.',
    upgraded: 'Rivals tried to impede his progress, yet he never conceded control.',
    fixCue: '"impede" = slow down/block; "eliminate" = remove completely; "concede" = reluctantly give up/admit.'
  },
  {
    atomicCode: 'P082',
    dimension: 'pronunciation',
    keys: ['penetrate', 'permeate', 'repatriate'],
    original: 'pe-NE-trate / per-ME-ate',
    upgraded: 'PEN-e-trate / PER-me-ate (1st syllable); re-PA-tri-ate (2nd syllable)',
    fixCue: '3-syllable -ate verbs stress syllable 1; 4-syllable -ate verbs stress syllable 2.'
  },
  {
    atomicCode: 'V_SPK_28A',
    dimension: 'vocab',
    keys: ['hull', 'scramble', 'stumble'],
    original: 'The crew stumbled to patch the ship shell before sunset.',
    upgraded: 'The crew scrambled to patch the ship hull before sunset.',
    fixCue: '"hull" = main outer body of a ship/boat; "scramble" = move urgently/climb awkwardly, whereas "stumble" = trip.'
  },
  {
    atomicCode: 'V_STUB_29A',
    dimension: 'vocab',
    keys: ['impend', 'impede'],
    original: 'A severe storm was impeding over the valley and delaying traffic.',
    upgraded: 'A severe storm was impending over the valley and impeding traffic.',
    fixCue: '"impend" = loom/be about to happen; "impede" = actively block or slow down progress.'
  },
  {
    atomicCode: 'V_STUB_29B',
    dimension: 'vocab',
    keys: ['parallel', 'benchmark', 'flute', 'stilt'],
    original: 'Their results set a new parallel for the whole industry.',
    upgraded: 'Their results set a new benchmark with no close parallel in the industry.',
    fixCue: '"benchmark" = standard reference point for judging quality; "parallel" = close match or side-by-side line.'
  },
  {
    atomicCode: 'P_DEC29_01',
    dimension: 'pronunciation',
    keys: ['lamb', 'vomit', 'mitigate', 'shovel'],
    original: 'lam-b / WAH-mit / mi-TI-gate / SHOW-vel',
    upgraded: 'LAM (silent b) / VAH-mit (/v/ teeth on lip) / MI-ti-gate (1st) / SHUH-vul (/ʌ/)',
    fixCue: 'Drop final "b" in "lamb"; bite lower lip for /v/ in "vomit"; stress syllable 1 in "MI-ti-gate" and "SHUH-vul".'
  },
  {
    atomicCode: 'V_DUE_28A',
    dimension: 'vocab',
    keys: ['deduction', 'sedate', 'prospect', 'sleeve'],
    original: 'The calm deduction calmed the patient before surgery.',
    upgraded: 'The mild sedative sedated the patient, improving the prospect of recovery.',
    fixCue: '"deduction" = logical conclusion or subtraction; "sedate" = calm/tranquilize; "prospect" = future possibility.'
  },
  {
    atomicCode: 'V046',
    dimension: 'vocab',
    keys: ['clasped', 'clasp', 'thud'],
    original: 'She clapped the iron rail tightly as the heavy bag landed with a loud ring.',
    upgraded: 'She clasped the iron rail tightly as the heavy bag landed with a dull thud.',
    fixCue: '"clasped" = gripped tightly with fingers; "thud" = dull, heavy drop sound (never metallic ring).'
  },
  {
    atomicCode: 'R026',
    dimension: 'grammar',
    keys: ['crept', 'creeped', 'creep'],
    original: 'Cold mist creeped quietly across the valley before sunrise.',
    upgraded: 'Cold mist crept quietly across the valley before sunrise.',
    fixCue: 'Irregular past tense of "creep" is "crept" (like keep->kept, sleep->slept), never "*creeped".'
  },
  {
    atomicCode: 'T0_INITIATIVE',
    dimension: 'collocation',
    keys: ['initiative', 'prospective', 'take the initiative'],
    original: 'The teacher made an initial to welcome perspective families to the school.',
    upgraded: 'The teacher took the initiative to welcome prospective families to the school.',
    fixCue: 'Use "take the initiative" (proactive step) and "prospective" (future/potential, vs. perspective = viewpoint).'
  },
  {
    atomicCode: 'T0_COUNTERACT',
    dimension: 'vocab',
    keys: ['counteract', 'intermittent'],
    original: 'The awning helped interact the damage from continuous-stop rain.',
    upgraded: 'The awning helped counteract the damage from intermittent rain.',
    fixCue: '"counteract" = offset/reduce a bad effect; "intermittent" = starting and stopping at intervals.'
  }
]);

const LIVE_DRAFT_RULES = Object.freeze([
  {
    id: 'W_RULE_MAKE_RESEARCH',
    atomicCode: 'C031',
    dimension: 'collocation',
    regex: /\b(?:make|made|making)\s+(?:a\s+|more\s+|some\s+)?research\b/i,
    replace: (m) => m.replace(/\bmake\b/i, 'conduct').replace(/\bmade\b/i, 'conducted').replace(/\bmaking\b/i, 'conducting'),
    fixCue: 'Use "conduct research" or "do research" instead of "make research".'
  },
  {
    id: 'W_RULE_MET_PLATEAU',
    atomicCode: 'C032',
    dimension: 'collocation',
    regex: /\b(?:meet|met|meeting)\s+a\s+plateau\b/i,
    replace: (m) => m.replace(/\bmeet\b/i, 'hit').replace(/\bmet\b/i, 'hit').replace(/\bmeeting\b/i, 'hitting'),
    fixCue: 'Use "hit a plateau" or "reach a plateau" (never "meet a plateau").'
  },
  {
    id: 'W_RULE_HOWEVER_COMMA',
    atomicCode: 'W010',
    dimension: 'writing',
    regex: /([a-z0-9])\s*,\s*(however|therefore)\s*,/i,
    replace: (_m, g1, g2) => `${g1}; ${g2},`,
    fixCue: 'Use a semicolon (;) before "however / therefore" joining two independent clauses.'
  },
  {
    id: 'W_RULE_THOUGH_BUT',
    atomicCode: 'VLOG_07',
    dimension: 'grammar',
    regex: /\b(even though|although|though)\b([^.!?]{3,90}?),\s*\bbut\b\s+/i,
    replace: (_m, g1, g2) => `${g1}${g2}, `,
    fixCue: 'Remove "but" when the sentence already starts with "Even though / Although".'
  },
  {
    id: 'W_RULE_DWELL_PREP',
    atomicCode: 'C012',
    dimension: 'collocation',
    regex: /\b(dwell|dwelt|dwelling)\s+(at|to|with)\b/i,
    replace: (_m, g1) => `${g1} on`,
    fixCue: 'Always pair "dwell" with "on" (dwell on a mistake/thought).'
  },
  {
    id: 'W_RULE_A_FLU',
    atomicCode: 'G019',
    dimension: 'grammar',
    regex: /\b(catch|caught|have|had)\s+a\s+flu\b/i,
    replace: (_m, g1) => `${g1} the flu`,
    fixCue: 'Use "the flu" (never "a flu").'
  },
  {
    id: 'W_RULE_DESPITE_OF',
    atomicCode: 'GRA-DESPITE',
    dimension: 'grammar',
    regex: /\bdespite\s+of\b/i,
    replace: 'despite',
    fixCue: 'Use "despite + noun/gerund" (no "of"), or use "in spite of".'
  },
  {
    id: 'W_RULE_DISCUSS_ABOUT',
    atomicCode: 'COL-DISCUSS',
    dimension: 'collocation',
    regex: /\bdiscuss\s+about\b/i,
    replace: 'discuss',
    fixCue: '"Discuss" is transitive — say "discuss the issue", never "discuss about".'
  },
  {
    id: 'W_RULE_MARRIED_WITH',
    atomicCode: 'COL-MARRIED',
    dimension: 'collocation',
    regex: /\bmarried\s+with\b/i,
    replace: 'married to',
    fixCue: 'Use "married to someone" (not "married with").'
  },
  {
    id: 'W_RULE_IN_OTHER_HAND',
    atomicCode: 'COL-HAND',
    dimension: 'collocation',
    regex: /\bin\s+the\s+other\s+hand\b/i,
    replace: 'on the other hand',
    fixCue: 'Fixed discourse marker: "on the other hand" (not "in the other hand").'
  },
  {
    id: 'W_RULE_DEPEND_OF',
    atomicCode: 'COL-DEPEND',
    dimension: 'collocation',
    regex: /\bdepend(s|ed|ing)?\s+of\b/i,
    replace: (_m, suf = '') => `depend${suf || ''} on`,
    fixCue: 'Always pair "depend" with "on" (depend on), never "of".'
  },
  {
    id: 'W_RULE_DOUBLE_COMP',
    atomicCode: 'GRA-DOUBLE-COMP',
    dimension: 'grammar',
    regex: /\bmore\s+(easier|better|faster|harder|cheaper|simpler)\b/i,
    replace: (_m, adj) => adj,
    fixCue: 'Drop "more" before short comparatives (say "easier / better", never "more easier").'
  },
  {
    id: 'W_RULE_UNCOUNTABLE_S',
    atomicCode: 'GRA-UNCOUNTABLE',
    dimension: 'grammar',
    regex: /\b(informations|advices|equipments|furnitures)\b/i,
    replace: (_m, w) => w.slice(0, -1),
    fixCue: 'Uncountable nouns take no -s (information, advice, equipment, furniture).'
  },
  {
    id: 'W_RULE_EXTREME_ADJ',
    atomicCode: 'COL-EXTREME-ADJ',
    dimension: 'collocation',
    regex: /\bvery\s+(exhausted|essential|freezing|furious|tiny|huge)\b/i,
    replace: (_m, adj) => `absolutely ${adj}`,
    fixCue: 'Pair extreme adjectives with "absolutely / completely", not "very".'
  },
  {
    id: 'W_RULE_CONTRACTIONS',
    atomicCode: 'W001',
    dimension: 'writing',
    regex: /\b(don't|doesn't|can't|won't|isn't|aren't|didn't)\b/i,
    replace: (m) => {
      const map = {
        "don't": 'do not',
        "doesn't": 'does not',
        "can't": 'cannot',
        "won't": 'will not',
        "isn't": 'is not',
        "aren't": 'are not',
        "didn't": 'did not'
      };
      return map[m.toLowerCase()] || m;
    },
    fixCue: 'Expand contractions (does not / cannot) in formal academic writing.'
  },
  {
    id: 'W_RULE_CRAZY_ABOUT_HOW',
    atomicCode: 'COL_DEC29_01',
    dimension: 'collocation',
    regex: /\bcrazy\s+about\s+how\b/i,
    replace: () => 'crazy how',
    fixCue: 'Drop "about" before a "how"-clause: say "crazy how fast..." (not "crazy about how").'
  },
  {
    id: 'W_RULE_ON_THE_CHRISTMAS',
    atomicCode: 'GRA_DEC29_02',
    dimension: 'grammar',
    regex: /\bon\s+the\s+Christmas\s+Day\b/i,
    replace: () => 'on Christmas Day',
    fixCue: 'Omit "the" before holiday names with Day: say "on Christmas Day".'
  },
  {
    id: 'W_RULE_EVERY_TIME_WHEN',
    atomicCode: 'GRA_DEC29_03',
    dimension: 'grammar',
    regex: /\bevery\s+time\s+when\b/i,
    replace: () => 'every time',
    fixCue: '"every time" already acts as a conjunction—drop redundant "when".'
  },
  {
    id: 'W_RULE_EVERYTHING_WHAT',
    atomicCode: 'GRA_DEC29_04',
    dimension: 'grammar',
    regex: /\beverything\s+what\s+happened\b/i,
    replace: () => 'everything that happened',
    fixCue: 'Use "that" after "everything" (never "everything what happened").'
  },
  {
    id: 'W_RULE_PLURAL_SUBJ_SG_VERB',
    atomicCode: 'GRA_DEC29_05',
    dimension: 'grammar',
    regex: /\b(things|pronouns)\s+(has|is)\b/i,
    replace: (_m, subj, verb) => `${subj} ${verb.toLowerCase() === 'has' ? 'have' : 'are'}`,
    fixCue: 'Plural subjects take plural verbs: "things have" / "pronouns are".'
  },
  {
    id: 'W_RULE_SO_MANY_FAT',
    atomicCode: 'GRA_DEC29_06',
    dimension: 'grammar',
    regex: /\b(?:so\s+many\s+fats?|so\s+much\s+fats)\b/i,
    replace: () => 'so much fat',
    fixCue: '"fat" is uncountable in general diet contexts: say "so much fat".'
  }
]);

function cleanStr(v) {
  return String(v ?? '').replace(/\s+/g, ' ').trim();
}

function lcsDiff(aList, bList) {
  const m = aList.length;
  const n = bList.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (aList[i].toLowerCase() === bList[j].toLowerCase()) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }
  const leftTokens = [];
  const rightTokens = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (aList[i].toLowerCase() === bList[j].toLowerCase()) {
      leftTokens.push({ text: aList[i], kind: 'same' });
      rightTokens.push({ text: bList[j], kind: 'same' });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      leftTokens.push({ text: aList[i], kind: 'del' });
      i++;
    } else {
      rightTokens.push({ text: bList[j], kind: 'add' });
      j++;
    }
  }
  while (i < m) leftTokens.push({ text: aList[i++], kind: 'del' });
  while (j < n) rightTokens.push({ text: bList[j++], kind: 'add' });
  return { leftTokens, rightTokens };
}

/**
 * Compute side-by-side diff tokens (word-level for phrases/sentences, char-level for single words).
 */
export function computeContrastDiff(wrongText, rightText, { mode = 'auto' } = {}) {
  const wrong = cleanStr(wrongText);
  const right = cleanStr(rightText);
  if (!wrong && !right) {
    return { mode: 'word', leftTokens: [], rightTokens: [] };
  }
  const resolvedMode =
    mode === 'char' || mode === 'word'
      ? mode
      : (!wrong.includes(' ') && !right.includes(' ') && wrong.length <= 28 && right.length <= 28 ? 'char' : 'word');

  if (resolvedMode === 'char') {
    const { leftTokens, rightTokens } = lcsDiff(Array.from(wrong), Array.from(right));
    return { mode: 'char', leftTokens, rightTokens };
  }
  const aWords = wrong ? wrong.split(' ') : [];
  const bWords = right ? right.split(' ') : [];
  const { leftTokens, rightTokens } = lcsDiff(aWords, bWords);
  return { mode: 'word', leftTokens, rightTokens };
}

/**
 * Detect live Writing/Speaking Defense slips in a user's Transfer or Complex Lab draft.
 */
export function detectLiveDraftContrast(draftText) {
  const raw = cleanStr(draftText);
  if (!raw || raw.length < 6) return null;
  for (const rule of LIVE_DRAFT_RULES) {
    const match = raw.match(rule.regex);
    if (!match) continue;
    const upgraded = raw.replace(rule.regex, rule.replace);
    if (upgraded.toLowerCase() === raw.toLowerCase()) continue;
    const diff = computeContrastDiff(raw, upgraded, { mode: 'word' });
    return {
      dimension: rule.dimension,
      dimensionLabel: CONTRAST_DIMENSION_LABELS[rule.dimension] || 'Writing Surgery',
      atomicCode: rule.atomicCode,
      leftLabel: 'Your Draft',
      rightLabel: 'Band 7.5+ Fix',
      original: raw,
      upgraded,
      fixCue: rule.fixCue,
      mode: diff.mode,
      leftTokens: diff.leftTokens,
      rightTokens: diff.rightTokens,
      source: 'live_draft_detector'
    };
  }
  return null;
}

/**
 * Build a unified lookup index from persisted streamAQueue, current pack surgery items,
 * and BUILTIN_STREAM_A_CONTRAST_BANK.
 */
function escapeRegExp(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildStreamAContrastRegistry(state = {}) {
  const byCode = new Map();
  const byKey = new Map();

  const register = (entry, { override = false } = {}) => {
    if (!entry || (!cleanStr(entry.original) && !cleanStr(entry.upgraded))) return;
    const norm = {
      atomicCode: cleanStr(entry.atomicCode || entry.atomic_code || ''),
      dimension: cleanStr(entry.dimension || entry.knowledgeTrack || 'vocab').toLowerCase(),
      original: cleanStr(entry.original),
      upgraded: cleanStr(entry.upgraded),
      fixCue: cleanStr(entry.fixCue || entry.fix_cue || entry.anchor || ''),
      keys: Array.isArray(entry.keys) ? entry.keys.map((k) => cleanStr(k).toLowerCase()).filter(Boolean) : []
    };
    if (norm.atomicCode && (override || !byCode.has(norm.atomicCode.toLowerCase()))) {
      byCode.set(norm.atomicCode.toLowerCase(), norm);
    }
    for (const k of norm.keys) {
      if (override || !byKey.has(k)) byKey.set(k, norm);
    }
  };

  // Base curated Stream A bank (lowest precedence)
  for (const b of BUILTIN_STREAM_A_CONTRAST_BANK) register(b, { override: false });

  // Persisted user Stream A queue (overrides generic builtins)
  const queue = Array.isArray(state?.streamAQueue) ? state.streamAQueue : [];
  for (const qItem of queue) {
    const sbs = qItem?.sideBySideSurgery || qItem?.side_by_side_surgery || qItem?.surgery;
    const orig = cleanStr(sbs?.original || qItem?.original || qItem?.wrong || '');
    const upg = cleanStr(sbs?.upgraded || qItem?.upgraded || qItem?.targetSentence || qItem?.right || '');
    if (!orig && !upg) continue;
    const keys = [qItem?.target, qItem?.word, qItem?.targetExpression].map((v) => cleanStr(v).toLowerCase()).filter(Boolean);
    register({
      atomicCode: qItem?.atomic_code || qItem?.atomicCode || '',
      dimension: qItem?.knowledgeTrack || qItem?.knowledge_track || qItem?.dimension || 'vocab',
      original: orig,
      upgraded: upg,
      fixCue: sbs?.fixCue || sbs?.fix_cue || sbs?.anchor || qItem?.fixCue || qItem?.fix_cue || '',
      keys
    }, { override: true });
  }

  // Pull live surgery metadata from ALL current pack pools (highest precedence)
  const pack = state?.dailyPack || {};
  const packPools = [
    ...(Array.isArray(pack.vocabularyPractice) ? pack.vocabularyPractice : []),
    ...(Array.isArray(pack.spellingTasks) ? pack.spellingTasks : []),
    ...(Array.isArray(pack.chunkContextTasks) ? pack.chunkContextTasks : []),
    ...(Array.isArray(pack.sentences) ? pack.sentences : []),
    ...(Array.isArray(pack.listeningTasks) ? pack.listeningTasks : []),
    ...(Array.isArray(pack.transferTasks) ? pack.transferTasks : [])
  ];
  for (const pItem of packPools) {
    const sbs = pItem?.sideBySideSurgery || pItem?.side_by_side_surgery || pItem?.surgery;
    if (sbs && (cleanStr(sbs.original) || cleanStr(sbs.upgraded))) {
      const keys = [pItem.target, pItem.word, pItem.targetExpression].map((v) => cleanStr(v).toLowerCase()).filter(Boolean);
      register({
        atomicCode: pItem.atomic_code || pItem.atomicCode || '',
        dimension: pItem.knowledgeTrack || pItem.knowledge_track || 'vocab',
        original: sbs.original || '',
        upgraded: sbs.upgraded || '',
        fixCue: sbs.fixCue || sbs.fix_cue || sbs.anchor || pItem.fixCue || pItem.fix_cue || '',
        keys
      }, { override: true });
    }
  }

  return { byCode, byKey };
}

function finalizeContrastPayload(raw, { defaultDimension = 'vocab', leftLabel = 'Before / Slip', rightLabel = 'Native / Upgraded', mode = 'auto', source = 'explicit' } = {}) {
  const original = cleanStr(raw.original);
  const upgraded = cleanStr(raw.upgraded);
  if (!original && !upgraded) return null;
  const dimension = cleanStr(raw.dimension || defaultDimension).toLowerCase() || 'vocab';
  const diff = computeContrastDiff(original, upgraded, { mode });
  return {
    dimension,
    dimensionLabel: CONTRAST_DIMENSION_LABELS[dimension] || 'Stream A Surgery',
    atomicCode: cleanStr(raw.atomicCode || raw.atomic_code || ''),
    leftLabel,
    rightLabel,
    original,
    upgraded,
    fixCue: cleanStr(raw.fixCue || raw.fix_cue || raw.anchor || ''),
    mode: diff.mode,
    leftTokens: diff.leftTokens,
    rightTokens: diff.rightTokens,
    source
  };
}

/**
 * Universal resolver across Stages 1, 2, 3, 5, 6, and 7.
 * Never returns a spoiler before submission — callers invoke only in post-answer / revealed states.
 */
export function resolveContrastSurgeryForItem(item = {}, context = {}) {
  const stage = cleanStr(context.stage || '').toLowerCase();
  const state = context.state || {};
  const track = cleanStr(item?.knowledgeTrack || item?.knowledge_track || (stage === 'stage2' ? 'spelling' : stage === 'stage5' ? 'listening' : 'vocab')).toLowerCase();
  const atomicCode = cleanStr(item?.atomicCode || item?.atomic_code || '');

  // Priority 0 (Stage 2 live spelling slip): Always show the user's actual char-level slip first when wrong
  if (stage === 'stage2') {
    const typed = cleanStr(context.userAnswer || '');
    const target = cleanStr(item?.target || '');
    if (typed && target && typed.toLowerCase() !== target.toLowerCase()) {
      const explicitS2 = item?.sideBySideSurgery || item?.side_by_side_surgery || item?.surgery;
      const reg = buildStreamAContrastRegistry(state);
      const regHit = (atomicCode && reg.byCode.get(atomicCode.toLowerCase())) || reg.byKey.get(target.toLowerCase()) || null;
      return finalizeContrastPayload(
        {
          original: typed,
          upgraded: target,
          fixCue: cleanStr(explicitS2?.fixCue || explicitS2?.fix_cue || explicitS2?.anchor || item?.fixCue || item?.fix_cue || regHit?.fixCue || `Compare exact letter order: "${typed}" vs "${target}".`),
          atomicCode: atomicCode || regHit?.atomicCode || '',
          dimension: 'spelling'
        },
        {
          defaultDimension: 'spelling',
          leftLabel: 'Your Spelling',
          rightLabel: 'Target Spelling',
          mode: 'char',
          source: 'live_spelling_slip'
        }
      );
    }
  }

  // Priority 1: Explicit sideBySideSurgery / surgery on the item itself
  const explicit = item?.sideBySideSurgery || item?.side_by_side_surgery || item?.surgery;
  if (explicit && typeof explicit === 'object' && (cleanStr(explicit.original) || cleanStr(explicit.upgraded))) {
    return finalizeContrastPayload(
      {
        original: explicit.original || '',
        upgraded: explicit.upgraded || item?.targetSentence || item?.fullTextEn || item?.text || '',
        fixCue: explicit.fixCue || explicit.fix_cue || explicit.anchor || item?.fixCue || item?.fix_cue || '',
        atomicCode,
        dimension: track
      },
      {
        defaultDimension: track,
        leftLabel: stage === 'stage2' ? 'Before / Slip' : 'Before',
        rightLabel: 'Upgraded',
        source: 'explicit_card'
      }
    );
  }

  // Priority 2: Live user slip in Stage 2 (character-level spelling contrast)
  if (stage === 'stage2') {
    const typed = cleanStr(context.userAnswer || '');
    const target = cleanStr(item?.target || '');
    if (typed && target && typed.toLowerCase() !== target.toLowerCase()) {
      const reg = buildStreamAContrastRegistry(state);
      const regHit = (atomicCode && reg.byCode.get(atomicCode.toLowerCase())) || reg.byKey.get(target.toLowerCase()) || null;
      return finalizeContrastPayload(
        {
          original: typed,
          upgraded: target,
          fixCue: cleanStr(item?.fixCue || regHit?.fixCue || `Compare exact letter order: "${typed}" vs "${target}".`),
          atomicCode: atomicCode || regHit?.atomicCode || '',
          dimension: 'spelling'
        },
        {
          defaultDimension: 'spelling',
          leftLabel: 'Your Spelling',
          rightLabel: 'Target Spelling',
          mode: 'char',
          source: 'live_spelling_slip'
        }
      );
    }
  }

  // Priority 3: Live user slip in Stage 5 (Listening Weak-Form Micro-Cloze miss)
  if (stage === 'stage5') {
    const picked = cleanStr(context.userAnswer || '');
    const targetText = cleanStr(item?.text || '');
    if (picked && targetText && context.isWrong && picked.toLowerCase() !== targetText.toLowerCase()) {
      return finalizeContrastPayload(
        {
          original: picked,
          upgraded: targetText,
          fixCue: cleanStr(item?.fixCue || 'Re-listen to the weak-form link where your ears missed the unstressed word.'),
          atomicCode,
          dimension: 'listening'
        },
        {
          defaultDimension: 'listening',
          leftLabel: 'What You Picked',
          rightLabel: 'Native Sentence',
          mode: 'word',
          source: 'live_listening_slip'
        }
      );
    }
  }

  // Priority 4: Live draft slip in Stage 7 (Transfer / Complex Lab)
  if (stage === 'stage7' && cleanStr(context.userAnswer)) {
    const liveHit = detectLiveDraftContrast(context.userAnswer);
    if (liveHit) return liveHit;
  }

  // Priority 5: Stream A Contrast Registry lookup by atomicCode or target word/phrase
  const registry = buildStreamAContrastRegistry(state);
  let hit = null;
  if (atomicCode) hit = registry.byCode.get(atomicCode.toLowerCase()) || null;
  if (!hit) {
    const candidates = [
      cleanStr(item?.target || item?.word || '').toLowerCase(),
      cleanStr(item?.targetExpression || '').toLowerCase()
    ].filter(Boolean);
    for (const c of candidates) {
      if (registry.byKey.has(c)) {
        hit = registry.byKey.get(c);
        break;
      }
    }
  }
  if (!hit && (stage === 'stage5' || stage === 'stage7')) {
    const hay = cleanStr(item?.text || item?.sentence || item?.referenceAnswer || '').toLowerCase();
    if (hay) {
      for (const [k, entry] of registry.byKey.entries()) {
        if (k.length >= 5 && new RegExp(`\\b${escapeRegExp(k)}\\b`, 'i').test(hay)) {
          hit = entry;
          break;
        }
      }
    }
  }
  if (hit) {
    return finalizeContrastPayload(hit, {
      defaultDimension: hit.dimension || track,
      leftLabel: 'Common Slip',
      rightLabel: 'Native Target',
      source: 'stream_a_registry'
    });
  }

  return null;
}
