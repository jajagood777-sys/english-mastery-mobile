// YanDao v20.1.0 — Spoken Complex Sentence Imitation Lab
// SLA-backed 3-stage syntactic priming loop:
//   Stage 1: Full Spoken Model + Thought-Group Slashes (/) + Highlighted Frame
//   Stage 2: Skeleton Fading (keeps grammar frame + anchor slots, hides filler)
//   Stage 3: Free Slot-Swap (links user's real learned vocabulary into the same spoken frame)

export const COMPLEX_FRAME_TYPES = [
  {
    id: 'wh_cleft',
    label: 'Wh-Cleft Emphasis',
    pattern: 'What really matters is (that)...',
    tip: 'In natural speech, 94.6% of speakers split around "is" into two thought groups — a crisp pause boosts fluency.',
    triggers: ['What really matters is', "What I've noticed is", 'What surprised me is', 'What makes it tough is']
  },
  {
    id: 'conditional',
    label: 'Conditional Chain',
    pattern: "If you [V], you'll end up [V-ing]...",
    tip: 'Use spoken consequence verbs like "end up" or "tend to" instead of stiff textbook conditionals.',
    triggers: ['If you', "you'll end up", 'unless you', 'as long as']
  },
  {
    id: 'concession',
    label: 'Concession Frame',
    pattern: 'Even though [clause], [main clause]...',
    tip: 'Concede first, then land your point: keep "Even though" light and stress the key word in the main clause.',
    triggers: ['Even though', 'Although']
  },
  {
    id: 'contrast',
    label: 'Balanced Contrast',
    pattern: 'While [clause A], [clause B]...',
    tip: 'IELTS Speaking Part 3 staple: slight rise on the first clause, steady falling tone on the second.',
    triggers: ['While']
  },
  {
    id: 'cause_result',
    label: 'Cause-to-Result',
    pattern: 'Since [clause], [main clause]...',
    tip: 'Opening with "Since" or "Because" sounds far more natural in speech than formal "Therefore".',
    triggers: ['Since', 'Because']
  },
  {
    id: 'frame_relative',
    label: 'Shell Relative Clause',
    pattern: 'One of the things I [V] is ... that ...',
    tip: 'Launch with a shell chunk to buy a second of thinking time, then expand with a "that" clause.',
    triggers: ['One of the things', 'The kind of', 'that']
  },
  {
    id: 'which_comment',
    label: 'Which-Comment Clause',
    pattern: '..., which makes it [adj] to ...',
    tip: 'Finish a clean base clause, then glide into a "which" comment to upgrade complexity without stalling.',
    triggers: [', which makes it', ', which is why', ', which means']
  },
  {
    id: 'cognitive_comp',
    label: 'Stance Hedging',
    pattern: 'I tend to think (that) ...',
    tip: 'Frame opinions smoothly with "I tend to think" or "It seems to me" for natural spoken fluency.',
    triggers: ['I tend to think', 'It seems to me', "I've found that"]
  }
];

export const COMPLEX_STAGE_META = [
  { id: 'imitate', label: '1. Model Imitation', hint: 'Follow the `/` thought-group slashes and highlighted frame; listen first, then mirror the rhythm.' },
  { id: 'skeleton', label: '2. Frame Cloze', hint: 'Hide the detail words and speak the full sentence smoothly from the grammar frame alone.' },
  { id: 'swap', label: '3. Free Slot-Swap', hint: 'Keep the same spoken frame and swap in your target words below to say something true to you!' }
];

export const COMPLEX_IMITATION_TOPICS = [
  {
    id: 'work_routine',
    label: 'Work & Daily Routine',
    drills: [
      {
        id: 'work-wh-1',
        frameId: 'wh_cleft',
        sentence: "What really matters is keeping a steady pace, rather than burning out in the first two hours.",
        chunks: "What really matters / is keeping a steady pace, / rather than burning out / in the first two hours.",
        skeleton: "What really matters / is [keeping ___], / rather than [___] / in the first two hours.",
        swapTemplate: "What really matters is [V-ing + target word], rather than [contrast].",
        defaultWords: ['steady', 'pace', 'burn out']
      },
      {
        id: 'work-concession-2',
        frameId: 'concession',
        sentence: "Even though my morning schedule gets tight, setting clear priorities keeps me from feeling scattered.",
        chunks: "Even though my morning schedule gets tight, / setting clear priorities / keeps me from feeling scattered.",
        skeleton: "Even though [morning ___ gets ___], / [setting ___] / keeps me from [___].",
        swapTemplate: "Even though [situation], [action + target word] keeps me from [problem].",
        defaultWords: ['priority', 'schedule', 'scattered']
      },
      {
        id: 'work-which-3',
        frameId: 'which_comment',
        sentence: "I try to finish the toughest task before lunch, which makes it much easier to stay calm in the afternoon.",
        chunks: "I try to finish / the toughest task before lunch, / which makes it much easier / to stay calm in the afternoon.",
        skeleton: "I try to [___] before lunch, / which makes it much easier / to [___] in the afternoon.",
        swapTemplate: "I try to [habit + target word], which makes it much easier to [benefit].",
        defaultWords: ['task', 'calm', 'routine']
      },
      {
        id: 'work-cond-4',
        frameId: 'conditional',
        sentence: "If you leave small admin tasks until Friday, you'll end up wasting half your weekend catching up.",
        chunks: "If you leave small admin tasks until Friday, / you'll end up wasting / half your weekend catching up.",
        skeleton: "If you [leave ___ until ___], / you'll end up [___-ing] / half your [___].",
        swapTemplate: "If you [action + target word], you'll end up [V-ing consequence].",
        defaultWords: ['admin', 'catch up', 'deadline']
      }
    ]
  },
  {
    id: 'teaching_learning',
    label: 'Teaching & Learning',
    drills: [
      {
        id: 'teach-contrast-1',
        frameId: 'contrast',
        sentence: "While memorizing word lists feels productive, using new words in short spoken stories actually makes them stick.",
        chunks: "While memorizing word lists feels productive, / using new words in short spoken stories / actually makes them stick.",
        skeleton: "While [___ feels ___], / [using ___ in ___] / actually makes them [___].",
        swapTemplate: "While [old habit], [better method + target word] actually makes [result].",
        defaultWords: ['productive', 'stick', 'spoken']
      },
      {
        id: 'teach-rel-2',
        frameId: 'frame_relative',
        sentence: "One of the things I notice with young learners is that quick visual cues work far better than long explanations.",
        chunks: "One of the things I notice / with young learners / is that quick visual cues / work far better than long explanations.",
        skeleton: "One of the things I notice / with [___] / is that [___] / work far better than [___].",
        swapTemplate: "One of the things I notice is that [noun + target word] works better than [alternative].",
        defaultWords: ['cue', 'explanation', 'learner']
      },
      {
        id: 'teach-cause-3',
        frameId: 'cause_result',
        sentence: "Since kids lose focus after a few minutes, switching to a quick movement game brings their attention right back.",
        chunks: "Since kids lose focus / after a few minutes, / switching to a quick movement game / brings their attention right back.",
        skeleton: "Since [___ lose ___], / [switching to ___] / brings [___] right back.",
        swapTemplate: "Since [reason], [action + target word] brings [positive result].",
        defaultWords: ['focus', 'attention', 'switch']
      }
    ]
  },
  {
    id: 'city_living',
    label: 'City & Lifestyle',
    drills: [
      {
        id: 'city-contrast-1',
        frameId: 'contrast',
        sentence: "While big cities offer endless convenience, quieter towns give you the breathing room to hear yourself think.",
        chunks: "While big cities offer endless convenience, / quieter towns give you / the breathing room / to hear yourself think.",
        skeleton: "While [___ offer ___], / [___ give you] / [the ___] / to [___].",
        swapTemplate: "While [place A], [place B + target word] gives you [benefit].",
        defaultWords: ['convenience', 'breathing room', 'quiet']
      },
      {
        id: 'city-which-2',
        frameId: 'which_comment',
        sentence: "Everything in my neighborhood is within walking distance, which is why I barely ever feel stressed about commuting.",
        chunks: "Everything in my neighborhood / is within walking distance, / which is why / I barely ever feel stressed about commuting.",
        skeleton: "Everything in [___] / is [___], / which is why / I barely ever [___].",
        swapTemplate: "[Fact about your area + target word], which is why I [personal habit].",
        defaultWords: ['neighborhood', 'commute', 'distance']
      },
      {
        id: 'city-cog-3',
        frameId: 'cognitive_comp',
        sentence: "I tend to think that a livable city depends more on friendly public spaces than on shiny skyscrapers.",
        chunks: "I tend to think / that a livable city / depends more on friendly public spaces / than on shiny skyscrapers.",
        skeleton: "I tend to think / that [___] / depends more on [___] / than on [___].",
        swapTemplate: "I tend to think that [topic] depends more on [target word] than on [contrast].",
        defaultWords: ['livable', 'public space', 'depend']
      }
    ]
  },
  {
    id: 'travel_changes',
    label: 'Travel & Change',
    drills: [
      {
        id: 'travel-wh-1',
        frameId: 'wh_cleft',
        sentence: "What surprised me most about moving to a new place is how quickly small local habits start feeling familiar.",
        chunks: "What surprised me most / about moving to a new place / is how quickly / small local habits start feeling familiar.",
        skeleton: "What surprised me most / about [___] / is how quickly / [___] start feeling [___].",
        swapTemplate: "What surprised me most about [change] is how [target word] ...",
        defaultWords: ['familiar', 'local', 'adapt']
      },
      {
        id: 'travel-concession-2',
        frameId: 'concession',
        sentence: "Even though long train journeys test your patience, watching the landscape shift outside the window clears my head.",
        chunks: "Even though long train journeys / test your patience, / watching the landscape shift / outside the window clears my head.",
        skeleton: "Even though [___] / test your [___], / [___] / clears my head.",
        swapTemplate: "Even though [travel hassle], [experience + target word] makes it worth it.",
        defaultWords: ['landscape', 'patience', 'shift']
      },
      {
        id: 'travel-rel-3',
        frameId: 'frame_relative',
        sentence: "The kind of trip that stays with me longest is one where I slow down and talk to local people.",
        chunks: "The kind of trip / that stays with me longest / is one where I slow down / and talk to local people.",
        skeleton: "The kind of [___] / that stays with me longest / is one where [___] / and [___].",
        swapTemplate: "The kind of [noun] that [verb + target word] is one where [detail].",
        defaultWords: ['slow down', 'local', 'memorable']
      }
    ]
  },
  {
    id: 'tech_habits',
    label: 'Tech & Habits',
    drills: [
      {
        id: 'tech-cond-1',
        frameId: 'conditional',
        sentence: "If you keep notifications turned on all day, you'll end up reacting to everyone else instead of doing real work.",
        chunks: "If you keep notifications turned on all day, / you'll end up reacting / to everyone else / instead of doing real work.",
        skeleton: "If you keep [___] all day, / you'll end up [___-ing] / instead of [___].",
        swapTemplate: "If you [tech habit + target word], you'll end up [result].",
        defaultWords: ['notification', 'react', 'distract']
      },
      {
        id: 'tech-which-2',
        frameId: 'which_comment',
        sentence: "Offline audio lets me review English while walking, which means I don't have to stare at a screen at night.",
        chunks: "Offline audio lets me review English / while walking, / which means / I don't have to stare at a screen at night.",
        skeleton: "[___] lets me [___] / while [___], / which means / I don't have to [___].",
        swapTemplate: "[Tool + target word] lets me [action], which means [benefit].",
        defaultWords: ['offline', 'review', 'screen']
      },
      {
        id: 'tech-cog-3',
        frameId: 'cognitive_comp',
        sentence: "It seems to me that AI tools help most when they cut out repetitive prep work rather than doing the thinking for you.",
        chunks: "It seems to me / that AI tools help most / when they cut out repetitive prep work / rather than doing the thinking for you.",
        skeleton: "It seems to me / that [___] help most / when they [___] / rather than [___].",
        swapTemplate: "It seems to me that [tech + target word] helps most when [condition].",
        defaultWords: ['repetitive', 'prep', 'tool']
      }
    ]
  },
  {
    id: 'health_energy',
    label: 'Energy & Health',
    drills: [
      {
        id: 'health-cause-1',
        frameId: 'cause_result',
        sentence: "Since bright morning sunlight resets my body clock, stepping outside right after waking gives me cleaner energy than coffee.",
        chunks: "Since bright morning sunlight / resets my body clock, / stepping outside right after waking / gives me cleaner energy than coffee.",
        skeleton: "Since [___] / resets [___], / [stepping ___] / gives me [___].",
        swapTemplate: "Since [health trigger + target word], [daily action] gives me [benefit].",
        defaultWords: ['sunlight', 'reset', 'steady']
      },
      {
        id: 'health-concession-2',
        frameId: 'concession',
        sentence: "Even though a ten-minute afternoon rest sounds tiny, closing my eyes without scrolling completely restores my focus.",
        chunks: "Even though a ten-minute afternoon rest / sounds tiny, / closing my eyes without scrolling / completely restores my focus.",
        skeleton: "Even though [___] / sounds [___], / [___] / completely restores my [___].",
        swapTemplate: "Even though [small habit] sounds tiny, [action + target word] restores my [state].",
        defaultWords: ['restore', 'focus', 'scroll']
      },
      {
        id: 'health-wh-3',
        frameId: 'wh_cleft',
        sentence: "What I've noticed is that protecting my sleep schedule makes every other habit fall into place naturally.",
        chunks: "What I've noticed / is that protecting my sleep schedule / makes every other habit / fall into place naturally.",
        skeleton: "What I've noticed / is that [protecting ___] / makes [___] / fall into place naturally.",
        swapTemplate: "What I've noticed is that [habit + target word] makes [outcome].",
        defaultWords: ['protect', 'schedule', 'naturally']
      }
    ]
  }
];

function cleanWordToken(raw) {
  const s = String(raw || '').trim().replace(/^[^A-Za-z]+|[^A-Za-z\-'\s]+$/g, '').trim();
  if (!s || s.length < 3 || s.length > 32) return '';
  if (!/^[A-Za-z][A-Za-z\s'-]*$/.test(s)) return '';
  return s;
}

/**
 * Extract the user's real learned / recent / weak vocabulary words from YanDao state.
 * Prioritizes today's pack words, saved reading words, reviewed items, and FSRS cards.
 */
export function extractLearnedVocabPool(data = {}, maxCount = 24) {
  const seen = new Set();
  const pool = [];
  const pushWord = (rawWord, cue = '', source = 'learned', priority = 2) => {
    const word = cleanWordToken(rawWord);
    if (!word) return;
    const key = word.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    pool.push({ word, cue: String(cue || '').trim().slice(0, 48), source, priority });
  };

  // 1. Today's dailyPack vocabulary_practice (highest relevance — actively learned today)
  const vp = data?.dailyPack?.vocabularyPractice || data?.dailyPack?.vocabulary_practice || [];
  if (Array.isArray(vp)) {
    for (const row of vp) {
      const target = row?.target || row?.word || row?.term;
      const cue = row?.cue || row?.meaning || row?.gloss || '';
      const isWeak = Boolean(row?.isReviewMistake || row?.is_review_mistake);
      pushWord(target, cue, isWeak ? 'Today\'s Miss' : 'Today\'s Word', isWeak ? 0 : 1);
    }
  }

  // 2. Saved reading vocabulary marks (including double-tap marks)
  if (Array.isArray(data?.readingMarks)) {
    for (const mark of data.readingMarks) {
      if (mark?.harvestTier === 'drop') continue;
      pushWord(mark?.wordText || mark?.normalizedWord || mark?.word || mark?.text, mark?.savedGloss?.en || mark?.note || mark?.originalSentence || '', 'Reading Word', 1);
    }
  }

  // 3. Learned/attempted word items from item bank
  if (Array.isArray(data?.items)) {
    const sortedItems = [...data.items]
      .filter(it => it?.kind === 'word' && (it?.target || it?.word))
      .sort((a, b) => Number(b?.attempts || 0) - Number(a?.attempts || 0));
    for (const it of sortedItems) {
      pushWord(it.target || it.word, it.cue || '', it.attempts > 0 ? 'Practiced' : 'Lexicon', it.attempts > 0 ? 1 : 2);
    }
  }

  // 4. Mastered / Whitelist vocab words (reserve up to 4 priority slots so whitelisted words stay active in sentence building)
  if (Array.isArray(data?.masteredVocabWords)) {
    const masteredList = data.masteredVocabWords.filter(Boolean);
    masteredList.slice(-4).forEach((w) => pushWord(w, '', 'Mastered Echo', 0.5));
    masteredList.slice(0, -4).forEach((w) => pushWord(w, '', 'Mastered Echo', 2));
  }

  // 5. FSRS state keys (skip non-word IDs with colons/underscores)
  if (data?.fsrsState && typeof data.fsrsState === 'object') {
    for (const key of Object.keys(data.fsrsState)) {
      if (key.includes(':') || key.includes('_') || /\d/.test(key)) continue;
      pushWord(key, '', 'Memory Pool', 3);
    }
  }

  pool.sort((a, b) => a.priority - b.priority);
  return pool.slice(0, Math.max(1, Number(maxCount) || 24));
}

export function getComplexFrameById(frameId) {
  return COMPLEX_FRAME_TYPES.find(f => f.id === frameId) || COMPLEX_FRAME_TYPES[0];
}

export function getComplexTopicById(topicId) {
  return COMPLEX_IMITATION_TOPICS.find(t => t.id === topicId) || COMPLEX_IMITATION_TOPICS[0];
}

/**
 * Build a linked complex sentence drill combining the chosen topic, model sentence,
 * grammar frame metadata, and 2-3 of the user's real learned words.
 */
/**
 * Build a ready-to-complete half-sentence starter (3-18 English words) for Stage 3 slot-swap,
 * pre-filling the complex sentence trigger and the first learned vocabulary word to eliminate blank-box avoidance.
 */
export function buildComplexStage3Starter(drill = {}, frame = null, linkedWords = []) {
  const resolvedFrame = frame && frame.id ? frame : getComplexFrameById(drill?.frameId || 'wh_cleft');
  const rawWords = Array.isArray(linkedWords) && linkedWords.length
    ? linkedWords
    : (Array.isArray(drill?.defaultWords) ? drill.defaultWords : []);
  const firstWordObj = rawWords[0];
  const firstWord = cleanWordToken(typeof firstWordObj === 'string' ? firstWordObj : firstWordObj?.word) || 'focus';

  switch (resolvedFrame.id) {
    case 'wh_cleft':
      return `What really matters is using ${firstWord} when `;
    case 'conditional':
      return `If you pay attention to ${firstWord}, you'll end up `;
    case 'concession':
      return `Even though ${firstWord} takes extra effort, `;
    case 'contrast':
      return `While ${firstWord} takes daily practice, `;
    case 'cause_result':
      return `Since ${firstWord} plays a key role, `;
    case 'frame_relative':
      return `One of the things I've noticed about ${firstWord} is that `;
    case 'which_comment':
      return `I practice ${firstWord} every morning, which makes it easier to `;
    case 'cognitive_comp':
      return `I tend to think that ${firstWord} helps us `;
    default: {
      const trig = (Array.isArray(resolvedFrame.triggers) && resolvedFrame.triggers[0]) || 'What really matters is';
      return `${trig.replace(/^,\s*/, 'I use ' + firstWord + ', ')} ${trig.startsWith(',') ? '' : firstWord + ' '}to `.replace(/\s+/g, ' ');
    }
  }
}

export function buildLinkedComplexDrill({ topicId = 'work_routine', drillIndex = 0, learnedWords = [], customDrill = null } = {}) {
  const topic = getComplexTopicById(topicId);
  const safeIdx = topic.drills.length ? ((Number(drillIndex) % topic.drills.length) + topic.drills.length) % topic.drills.length : 0;
  const drill = customDrill && customDrill.sentence ? customDrill : topic.drills[safeIdx];
  const frame = getComplexFrameById(drill.frameId);

  const normalizedPool = (Array.isArray(learnedWords) ? learnedWords : [])
    .map(item => typeof item === 'string' ? { word: cleanWordToken(item), cue: '', source: 'Learned Word' } : item)
    .filter(item => item && item.word);

  const sentenceLower = String(drill.sentence || '').toLowerCase();
  const matchedInSentence = normalizedPool.filter(item => {
    const escaped = item.word.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(sentenceLower);
  });

  // Pick up to 3 linked words: prioritize matched words, then rotate deterministically from learned pool
  const linkedWords = [];
  const added = new Set();
  for (const m of matchedInSentence) {
    if (linkedWords.length >= 3) break;
    const k = m.word.toLowerCase();
    if (!added.has(k)) { added.add(k); linkedWords.push({ ...m, inModel: true }); }
  }
  if (normalizedPool.length > 0 && linkedWords.length < 3) {
    const offset = (safeIdx * 2) % normalizedPool.length;
    for (let i = 0; i < normalizedPool.length && linkedWords.length < 3; i++) {
      const candidate = normalizedPool[(offset + i) % normalizedPool.length];
      const k = candidate.word.toLowerCase();
      if (!added.has(k)) { added.add(k); linkedWords.push({ ...candidate, inModel: false }); }
    }
  }
  if (linkedWords.length === 0 && Array.isArray(drill.defaultWords)) {
    for (const w of drill.defaultWords.slice(0, 3)) {
      linkedWords.push({ word: w, cue: '', source: 'Core Sentence Word', inModel: true });
    }
  }

  const swapWords = linkedWords.slice(0, 2).map(w => w.word);
  const stage3Prompt = swapWords.length
    ? `Keep the "${frame.label}" frame (${frame.pattern}), weave ${swapWords.map(w => `"${w}"`).join(' + ')} into a real sentence about ${topic.label}, and record it.`
    : `Keep the "${frame.label}" frame (${frame.pattern}), build your own spoken complex sentence about ${topic.label}, and record it.`;

  const stage3Starter = buildComplexStage3Starter(drill, frame, linkedWords);
  return {
    topic,
    drill,
    frame,
    drillIndex: safeIdx,
    totalInTopic: topic.drills.length,
    linkedWords,
    matchedInSentence,
    stage3Prompt,
    stage3Starter
  };
}

/**
 * Build a concise prompt for AI Tutor to generate a fresh Band 7.5+ spoken complex sentence
 * combining the user's chosen topic, grammar frame, and real learned vocabulary.
 */
export function buildAiComplexSentencePrompt({ topicLabel, frame, learnedWords = [] } = {}) {
  const words = (Array.isArray(learnedWords) ? learnedWords : [])
    .map(w => (typeof w === 'string' ? w : w?.word))
    .filter(Boolean)
    .slice(0, 2);
  const wordRule = words.length
    ? `Naturally weave in these learned words: ${words.join(', ')}.`
    : 'Use natural everyday Band 7.5+ vocabulary.';
  return [
    `Create ONE natural spoken IELTS Band 7.5+ complex sentence (15–22 words, conversational cadence, NOT stiff essay prose).`,
    `Topic: ${topicLabel || 'Daily life'}.`,
    `Grammar frame: ${frame?.pattern || 'Even though ..., ...'}.`,
    wordRule,
    `Output EXACTLY 3 lines in English with these exact prefixes (no extra commentary):`,
    `SENTENCE: <the full spoken sentence>`,
    `CHUNKS: <the same sentence split into 3-4 natural thought groups with " / ">`,
    `SKELETON: <the same sentence keeping the grammar frame and replacing content phrases with [___]>`
  ].join('\n');
}

/**
 * Parse AI Tutor output into a structured custom drill object.
 */
export function parseAiComplexSentenceResponse(rawText, { topicId = 'work_routine', frameId = 'wh_cleft', linkedWords = [] } = {}) {
  const text = String(rawText || '').trim();
  if (!text) return null;
  const pickLine = (prefix) => {
    const m = text.match(new RegExp(`^${prefix}\\s*:\\s*(.+)$`, 'im'));
    return m ? m[1].trim().replace(/^["'“”]+|["'“”]+$/g, '') : '';
  };
  let sentence = pickLine('SENTENCE');
  let chunks = pickLine('CHUNKS');
  let skeleton = pickLine('SKELETON');

  if (!sentence) {
    // Graceful fallback: take first clean English sentence line
    const lines = text.split(/\n+/).map(l => l.trim()).filter(l => /[A-Za-z]{3,}/.test(l));
    sentence = (lines[0] || '').replace(/^[-*•\d.)\s]+/, '').trim();
  }
  if (!sentence) return null;
  if (!chunks) {
    // Insert thought-group slashes at punctuation or midpoint
    chunks = sentence.replace(/,\s+/g, ', / ');
    if (!chunks.includes('/')) {
      const words = sentence.split(/\s+/);
      if (words.length >= 8) {
        const mid = Math.floor(words.length / 2);
        chunks = `${words.slice(0, mid).join(' ')} / ${words.slice(mid).join(' ')}`;
      } else {
        chunks = sentence;
      }
    }
  }
  if (!skeleton) {
    const frame = getComplexFrameById(frameId);
    skeleton = `${frame.pattern.replace(/\.\.\./g, '[___]')}`;
  }
  const defaultWords = (Array.isArray(linkedWords) ? linkedWords : [])
    .map(w => (typeof w === 'string' ? w : w?.word))
    .filter(Boolean)
    .slice(0, 3);

  return {
    id: `ai-complex-${topicId}-${Date.now()}`,
    topicId,
    frameId,
    sentence,
    chunks,
    skeleton,
    swapTemplate: `${getComplexFrameById(frameId).pattern} (+ target word)`,
    defaultWords,
    isAiGenerated: true
  };
}

/**
 * Filter drills across all topics by frameId (or return all drills for a given topicId).
 */
export function listDrillsByFrame(frameId = 'all', topicId = 'work_routine') {
  const f = String(frameId || 'all').trim();
  if (!f || f === 'all') {
    const topic = COMPLEX_IMITATION_TOPICS.find(t => t.id === topicId) || COMPLEX_IMITATION_TOPICS[0];
    return (topic?.drills || []).map(d => ({ ...d, topicId: topic.id, topicLabel: topic.label }));
  }
  const out = [];
  for (const topic of COMPLEX_IMITATION_TOPICS) {
    for (const d of (topic.drills || [])) {
      if (d.frameId === f) out.push({ ...d, topicId: topic.id, topicLabel: topic.label });
    }
  }
  return out;
}

/**
 * Build a concise Band 7.5+ AI spoken critique prompt for a learner's Stage 3 slot-swap sentence.
 */
export function buildComplexSwapCritiquePrompt({ userSentence = '', frame = null, targetWords = [] } = {}) {
  const words = (Array.isArray(targetWords) ? targetWords : []).filter(Boolean).join(', ');
  return [
    'You are an encouraging IELTS Speaking Band 8.5 coach. Evaluate this learner sentence built with a spoken complex frame:',
    `Target frame: ${frame?.pattern || 'complex spoken sentence'}`,
    words ? `Target vocabulary to weave in: ${words}` : '',
    `Learner sentence: "${String(userSentence || '').trim()}"`,
    'Reply in EXACTLY 3 short lines (crisp plain English, zero jargon):',
    'Feedback: <1 sentence praising one strength + naming the 1 biggest naturalness or fluency fix>',
    'Upgrade: <1 more natural Band 7.5 spoken English version with / thought-group pauses>',
    'Intonation: <1 short cue on which word to stress or where to pause>'
  ].filter(Boolean).join('\n');
}
/**
 * Offline instant evaluator for Stage 3 (Free Slot-Swap) so learners get immediate
 * structural + vocabulary feedback even without configuring an external AI Key.
 */
export function evaluateComplexSwapOffline({ userSentence = '', frame = null, targetWords = [] } = {}) {
  const text = String(userSentence || '').replace(/\s+/g, ' ').trim();
  const resolvedFrame = frame && frame.id ? frame : COMPLEX_FRAME_TYPES[0];
  const words = text ? text.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const lower = text.toLowerCase();

  const frameRegexMap = {
    wh_cleft: /\bwhat\b[^.!?]{2,45}\bis\b/i,
    conditional: /\b(if|unless|as long as)\b/i,
    concession: /\b(even though|although|though)\b/i,
    contrast: /\b(while|whereas)\b/i,
    cause_result: /\b(since|because|as)\b/i,
    frame_relative: /\b(one of the things|the kind of|that|who|where)\b/i,
    which_comment: /,?\s*which\s+(makes|is|means|helps|allows|keeps|gives|leads)/i,
    cognitive_comp: /\b(i tend to think|it seems to me|i've found|i feel that|i believe)\b/i
  };

  const triggers = Array.isArray(resolvedFrame.triggers) ? resolvedFrame.triggers : [];
  const triggerHit = triggers.some(t => lower.includes(String(t || '').toLowerCase().replace(/^,\s*/, '')))
    || Boolean(frameRegexMap[resolvedFrame.id]?.test(text));

  const cleanTargets = (Array.isArray(targetWords) ? targetWords : [])
    .map(w => cleanWordToken(typeof w === 'string' ? w : w?.word))
    .filter(Boolean);

  const matchedWords = [];
  for (const tw of cleanTargets) {
    const stem = tw.toLowerCase().replace(/(ing|ed|es|s)$/i, '');
    const escFull = tw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escStem = stem.length >= 4 ? stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : escFull;
    if (new RegExp(`\\b${escFull}\\b`, 'i').test(lower) || new RegExp(`\\b${escStem}[a-z]{0,4}\\b`, 'i').test(lower)) {
      matchedWords.push(tw);
    }
  }

  const lengthOk = wordCount >= 10 && wordCount <= 28;
  const hasClauseJoin = /,|\b(that|which|because|since|while|although|though|if|when|where)\b/i.test(text);

  const checks = {
    hasFrame: triggerHit,
    hasLinkedWord: cleanTargets.length === 0 ? true : matchedWords.length > 0,
    goodLength: lengthOk,
    hasComplexClause: hasClauseJoin
  };

  let nextTip = 'Solid structure! Tap Start Recording below and say it aloud off-script to lock in muscle memory.';
  if (!text) {
    nextTip = 'Tap Insert Frame Starter or dictate a sentence to begin.';
  } else if (!triggerHit) {
    nextTip = `Try opening with the "${resolvedFrame.pattern}" frame cue (e.g., ${triggers[0] || resolvedFrame.pattern}).`;
  } else if (wordCount < 10) {
    nextTip = 'A bit short — flesh out the reason or outcome clause (12–22 words hits the IELTS Speaking sweet spot).';
  } else if (cleanTargets.length > 0 && matchedWords.length === 0) {
    nextTip = `Frame hit! Now try weaving "${cleanTargets[0]}" into the sentence.`;
  }

  const passedCount = Object.values(checks).filter(Boolean).length;
  const levelLabel = !text
    ? 'Waiting for input'
    : passedCount === 4
      ? '✅ Solid Frame (Band 7.5+ Spoken Structure)'
      : passedCount >= 3
        ? '👍 Taking shape — one quick polish away'
        : '🛠 Refine the frame';

  return {
    wordCount,
    matchedWords,
    checks,
    levelLabel,
    summary: text
      ? `${levelLabel} · Frame ${triggerHit ? '✓' : 'missed'} · Linked words ${matchedWords.length}/${cleanTargets.length} · ${wordCount} words`
      : 'No sentence entered yet',
    nextTip
  };
}

/**
 * Extract natural multi-clause spoken complex sentences from today's pack speeches
 * so Stage 6 (Speech) and Stage 7 (Complex Sentences) connect seamlessly.
 */
export function extractSpeechComplexDrills(speeches = []) {
  const list = Array.isArray(speeches) ? speeches : [];
  const out = [];
  const seen = new Set();

  const detectFrameId = (s) => {
    const low = s.toLowerCase();
    if (/\bwhat\b[^.!?]{2,35}\bis\b/.test(low)) return 'wh_cleft';
    if (/\b(even though|although|though)\b/.test(low)) return 'concession';
    if (/\b(while|whereas)\b/.test(low)) return 'contrast';
    if (/\b(if|unless|as long as)\b/.test(low)) return 'conditional';
    if (/,\s*which\b/.test(low)) return 'which_comment';
    if (/\b(since|because)\b/.test(low)) return 'cause_result';
    if (/\b(i tend to|it seems to me|i've found)\b/.test(low)) return 'cognitive_comp';
    return 'frame_relative';
  };

  for (const sp of list) {
    const surgeryRows = Array.isArray(sp?.surgery?.rows) ? sp.surgery.rows : [];
    const surgerySentences = surgeryRows
      .map(r => String(r?.upgraded || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const raw = String(sp?.scriptEn || sp?.text || sp?.script || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    const rawSentences = raw ? raw.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean) : [];
    const sentences = [...surgerySentences, ...rawSentences];
    if (!sentences.length) continue;
    for (let i = 0; i < sentences.length; i++) {
      const sent = sentences[i];
      const wCount = sent.split(/\s+/).length;
      if (wCount < 11 || wCount > 36) continue;
      if (!/(,|\b(?:although|even though|while|since|because|if|which|that|what|yet|as)\b)/i.test(sent)) continue;
      const key = sent.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const frameId = detectFrameId(sent);
      const frame = getComplexFrameById(frameId);
      let chunks = sent.replace(/,\s+/g, ', / ');
      if (!chunks.includes('/')) {
        const ws = sent.split(/\s+/);
        const mid = Math.floor(ws.length / 2);
        chunks = `${ws.slice(0, mid).join(' ')} / ${ws.slice(mid).join(' ')}`;
      }
      const skeletonParts = chunks.split('/').map((seg, idx) => {
        const trimmed = seg.trim();
        const ws = trimmed.split(/\s+/);
        if (idx === 0 && ws.length >= 4) {
          return `${ws.slice(0, 3).join(' ')} [___]`;
        }
        if (ws.length >= 4) {
          return `${ws.slice(0, 2).join(' ')} [___]`;
        }
        return '[___]';
      });
      const contentWords = sent
        .replace(/[^A-Za-z\s'-]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length >= 5 && !/^(which|their|there|about|would|could|should|because|although|though|while|since|merman|elder)$/i.test(w))
        .slice(0, 3);

      out.push({
        id: `speech-complex-${sp?.id || 'sp'}-${i + 1}`,
        topicId: 'today_speech',
        frameId,
        sentence: sent,
        chunks,
        skeleton: skeletonParts.join(' / '),
        swapTemplate: `${frame.pattern} (from Today's Speech)`,
        defaultWords: contentWords.length ? contentWords : ['moment', 'benefit', 'conflict'],
        fromSpeechTitle: sp?.title || 'Today\'s Speech',
        isFromTodaySpeech: true
      });
    }
  }
  return out;
}
