/**
 * YanDao v20.8.4 — P0 Batch 1 Learning Enhancers (Pure-Additive Root ES Module)
 * Covers:
 *   #021 Confusable Triplet Comparison Card (pervade/permeate/penetrate + 9 sets + dynamic lookalikes)
 *   #022 Spelling Forge Character-Level Red/Green Diff + 5 Morph Rules
 *   #031 & #061 Real-Time ERRANT+FEI23 Chinese-English Grammar & Typo Scanner
 *   #041 & #042 Three-Anchor Speaking Cue Card (<=9 words) & Post-Recording 2-Item Deferred Self-Check Bar
 */

export const CONFUSABLE_TRIPLETS = [
  {
    words: ['pervade', 'permeate', 'penetrate'],
    distinctions: [
      { word: 'pervade', core: 'spread through an entire space or atmosphere (mood, scent, feeling)' },
      { word: 'permeate', core: 'seep gradually through porous material, culture, or ideas' },
      { word: 'penetrate', core: 'pierce through a barrier or break into a market with force' }
    ],
    contrast: 'A sense of unease pervaded the hall, while dampness permeated the walls and noise penetrated the closed doors.'
  },
  {
    words: ['affect', 'effect', 'afflict'],
    distinctions: [
      { word: 'affect', core: 'v. to influence (action); n. emotion/mood' },
      { word: 'effect', core: 'n. result/outcome; v. to bring about' },
      { word: 'afflict', core: 'v. to cause pain or suffering (illness, hardship)' }
    ],
    contrast: 'Chronic stress can affect sleep, produce a lasting effect on memory, and afflict people of all ages.'
  },
  {
    words: ['elicit', 'illicit', 'explicit'],
    distinctions: [
      { word: 'elicit', core: 'v. to draw out a response, reaction, or information' },
      { word: 'illicit', core: 'adj. illegal, forbidden, or unlawful' },
      { word: 'explicit', core: 'adj. clear, direct, and stated plainly' }
    ],
    contrast: 'Her explicit question elicited an awkward silence regarding the illicit transaction.'
  },
  {
    words: ['compliment', 'complement', 'implement'],
    distinctions: [
      { word: 'compliment', core: 'praise or flattery (i = I like you)' },
      { word: 'complement', core: 'complete or enhance well together (e = complete)' },
      { word: 'implement', core: 'v. put a plan, policy, or system into action' }
    ],
    contrast: 'The two skills complement each other well, earning compliments after we implemented the new plan.'
  },
  {
    words: ['eminent', 'imminent', 'prominent'],
    distinctions: [
      { word: 'eminent', core: 'distinguished and respected (e.g., an eminent scholar)' },
      { word: 'imminent', core: 'about to happen very soon' },
      { word: 'prominent', core: 'noticeable, well-known, or standing out' }
    ],
    contrast: 'An eminent scientist warned from a prominent stage that an energy shortage was imminent.'
  },
  {
    words: ['adapt', 'adopt', 'adept'],
    distinctions: [
      { word: 'adapt', core: 'v. adjust to new conditions or modify (adapt to)' },
      { word: 'adopt', core: 'v. take on a policy, idea, or child (adopt a policy)' },
      { word: 'adept', core: 'adj. highly skilled or proficient (adept at)' }
    ],
    contrast: 'Teams that are adept at learning quickly adopt new tools and adapt to shifting markets.'
  },
  {
    words: ['precede', 'proceed', 'exceed'],
    distinctions: [
      { word: 'precede', core: 'v. come before in time or order' },
      { word: 'proceed', core: 'v. move forward or continue (proceed with)' },
      { word: 'exceed', core: 'v. go beyond a limit or expectation' }
    ],
    contrast: 'A brief warm-up precedes the speech before we proceed to tasks that exceed our comfort zone.'
  },
  {
    words: ['discrete', 'discreet', 'decree'],
    distinctions: [
      { word: 'discrete', core: 'adj. separate, distinct, and individual' },
      { word: 'discreet', core: 'adj. careful, tactful, and low-key' },
      { word: 'decree', core: 'n./v. an official order; to rule formally' }
    ],
    contrast: 'Keep the two discrete files separate and remain discreet until the official decree is issued.'
  },
  {
    words: ['principal', 'principle', 'discipline'],
    distinctions: [
      { word: 'principal', core: 'adj. main/chief; n. school head or loan capital' },
      { word: 'principle', core: 'n. fundamental rule, belief, or law' },
      { word: 'discipline', core: 'n. self-control, field of study, or training' }
    ],
    contrast: 'The principal reason for progress is sticking to one principle with daily discipline.'
  },
  {
    words: ['stationary', 'stationery', 'sanctuary'],
    distinctions: [
      { word: 'stationary', core: 'adj. not moving (a = at rest)' },
      { word: 'stationery', core: 'n. writing paper and supplies (e = envelope)' },
      { word: 'sanctuary', core: 'n. a safe refuge or protected reserve' }
    ],
    contrast: 'The train stayed stationary while I packed my stationery inside a quiet wildlife sanctuary.'
  }
];

export function findConfusableTriplet(word, item = null) {
  const clean = String(word || '').trim().toLowerCase();
  if (!clean) return null;
  const hit = CONFUSABLE_TRIPLETS.find(t => t.words.includes(clean));
  if (hit) return hit;
  const lookalikes = Array.isArray(item?.lookalikes) ? item.lookalikes : (Array.isArray(item?.confusables) ? item.confusables : []);
  if (lookalikes.length >= 2) {
    const words = [clean, ...lookalikes.slice(0, 2).map(x => String(x).trim().toLowerCase())];
    return {
      words,
      distinctions: words.map((w, idx) => ({
        word: w,
        core: idx === 0 ? (item?.cue || item?.meaning || 'Target word') : 'High-risk look-alike distractor—watch the root and collocation'
      })),
      contrast: item?.example || `Compare ${words.join(' / ')} carefully in context.`
    };
  }
  return null;
}

export function createTripletComparisonCard(triplet) {
  if (!triplet || typeof document === 'undefined') return null;
  const box = document.createElement('div');
  box.className = 'yd-triplet-card';
  const title = document.createElement('div');
  title.className = 'yd-triplet-title';
  title.textContent = `Confusable Triplet Contrast: ${triplet.words.join(' · ')}`;
  box.append(title);

  const grid = document.createElement('div');
  grid.className = 'yd-triplet-grid';
  for (const row of triplet.distinctions || []) {
    const cell = document.createElement('div');
    cell.className = 'yd-triplet-cell';
    const w = document.createElement('strong');
    w.textContent = row.word;
    const c = document.createElement('span');
    c.textContent = row.core;
    cell.append(w, c);
    grid.append(cell);
  }
  box.append(grid);
  if (triplet.contrast) {
    const ex = document.createElement('p');
    ex.className = 'yd-triplet-contrast';
    ex.textContent = triplet.contrast;
    box.append(ex);
  }
  return box;
}

export function computeSpellingCharDiff(typedRaw = '', expectedRaw = '') {
  const a = String(typedRaw || '').trim();
  const b = String(expectedRaw || '').trim();
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1].toLowerCase() === b[j - 2].toLowerCase() && a[i - 2].toLowerCase() === b[j - 1].toLowerCase()) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  const tokens = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 1 && j > 1 && a[i - 1].toLowerCase() === b[j - 2].toLowerCase() && a[i - 2].toLowerCase() === b[j - 1].toLowerCase() && dp[i][j] === dp[i - 2][j - 2] + 1 && a[i - 1].toLowerCase() !== a[i - 2].toLowerCase()) {
      tokens.push({ type: 'swap', char: a.slice(i - 2, i), expected: b.slice(j - 2, j) });
      i -= 2; j -= 2;
    } else if (i > 0 && j > 0 && a[i - 1].toLowerCase() === b[j - 1].toLowerCase() && dp[i][j] === dp[i - 1][j - 1]) {
      tokens.push({ type: 'eq', char: b[j - 1] });
      i -= 1; j -= 1;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      tokens.push({ type: 'miss', char: b[j - 1], typed: a[i - 1] });
      i -= 1; j -= 1;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      tokens.push({ type: 'extra', char: a[i - 1] });
      i -= 1;
    } else {
      tokens.push({ type: 'miss', char: b[j - 1] });
      j -= 1;
    }
  }
  tokens.reverse();
  return tokens;
}

export function detectSpellingMorphRule(expectedRaw = '', typedRaw = '') {
  const exp = String(expectedRaw || '').trim().toLowerCase();
  const typ = String(typedRaw || '').trim().toLowerCase();
  if (!exp) return null;
  if (/(?:ing|ed|able|ible|ation)$/.test(exp) && /e(?:ing|ed|able)/.test(typ)) {
    return 'Spelling Rule 1 (Silent -e Drop): drop a final silent -e before adding a vowel suffix.';
  }
  if (/([bcdfghjklmnpqrstvwxyz])\1(?:ed|ing|er|en|ance|ence)/.test(exp)) {
    return 'Spelling Rule 2 (CVC Doubling): double the final consonant in a stressed short-vowel syllable (occur → occurred).';
  }
  if (/(?:ies|ied|ier|iest|ily)$/.test(exp)) {
    return 'Spelling Rule 3 (Consonant + y → i): change final y after a consonant to i before adding most suffixes.';
  }
  if (/cei|ie|ei/.test(exp) && (/ie/.test(typ) || /ei/.test(typ))) {
    return 'Spelling Rule 4 (i before e, except after c): use ie normally (achieve), but ei right after c (receive / perceive).';
  }
  if (/^(?:ac|af|ag|al|ap|ar|as|at|col|com|con|cor|il|im|in|ir|oc|of|op|sub|suc|suf|sup|sur)/.test(exp) && /([a-z])\1/.test(exp.slice(0, 4))) {
    return 'Spelling Rule 5 (Assimilated Prefix): Latin prefixes often double to match the root\'s first consonant (accommodate / irresistible).';
  }
  return 'Tip: sound out the red/orange syllable slowly twice, then rewrite chunk by chunk.';
}

export function createSpellingDiffPanel(typed, expected) {
  if (typeof document === 'undefined') return null;
  const tokens = computeSpellingCharDiff(typed, expected);
  const rule = detectSpellingMorphRule(expected, typed);
  const wrap = document.createElement('div');
  wrap.className = 'yd-spell-diff';

  const row = document.createElement('div');
  row.className = 'yd-spell-diff-tokens';
  for (const tk of tokens) {
    const span = document.createElement('span');
    span.className = `yd-char yd-char-${tk.type}`;
    if (tk.type === 'eq') span.textContent = tk.char;
    else if (tk.type === 'extra') span.textContent = tk.char;
    else if (tk.type === 'swap') span.textContent = `${tk.char}→${tk.expected}`;
    else span.textContent = tk.typed ? `${tk.typed}→${tk.char}` : `+${tk.char}`;
    row.append(span);
  }
  const legend = document.createElement('div');
  legend.className = 'yd-spell-diff-legend';
  legend.textContent = 'Green = correct · Red = extra letter · Orange = missing / swapped';
  const hint = document.createElement('div');
  hint.className = 'yd-spell-diff-rule';
  hint.textContent = rule;
  wrap.append(row, legend, hint);
  return wrap;
}

const COMMON_TYPOS = {
  enviroment: 'environment', goverment: 'government', recieve: 'receive',
  seperate: 'separate', occured: 'occurred', definately: 'definitely',
  untill: 'until', accomodate: 'accommodate', arguement: 'argument',
  independant: 'independent', beleive: 'believe', acheive: 'achieve',
  neccessary: 'necessary', occurence: 'occurrence', persistant: 'persistent',
  concious: 'conscious', recommand: 'recommend', tommorow: 'tomorrow',
  benificial: 'beneficial', rendar: 'render / rendered'
};

export function scanChineseEnglishErrors(rawText = '') {
  const text = String(rawText || '');
  if (!text.trim()) return [];
  const findings = [];
  if (/\bdespite\s+of\b/i.test(text)) {
    findings.push({ code: 'FEI23_DESPITE_OF', severity: 'warn', title: 'Avoid "despite of"', suggestion: 'Use "despite" + noun/gerund directly, or switch to "in spite of".' });
  } else if (/\bdespite\b/i.test(text) && !/\bdespite\s+the\s+fact\s+that\b/i.test(text)) {
    if (/\bdespite\s+(?:he|she|it|they|we|i|there|this|that)\s+(?:is|are|was|were|has|have|had|can|could|will|would|did|does|do|[a-z]+ed)\b/i.test(text)) {
      findings.push({ code: 'FEI23_DESPITE_CLAUSE', severity: 'warn', title: 'Full clause after "despite"', suggestion: '"Despite" takes a noun or gerund; use "although" or "even though" before a full clause.' });
    }
  }
  if (/\b(?:although|though|even\s+though)\b[^.?!;\n]{1,120}\bbut\b/i.test(text)) {
    findings.push({ code: 'FEI23_ALTHOUGH_BUT', severity: 'warn', title: '"although / though" paired with "but"', suggestion: 'Never use both "although/though" and "but" in the same sentence—drop "but".' });
  }
  if (/,\s*(?:therefore|however|moreover|furthermore|consequently|nevertheless)\s*,/i.test(text)) {
    findings.push({ code: 'ERRANT_COMMA_SPLICE', severity: 'warn', title: 'Comma splice (, therefore / however / moreover,)', suggestion: 'Replace the comma before the conjunctive adverb with a semicolon (;) or period (.).' });
  }
  if (/\brender(?:s|ed|ing)?\s+(?:it|them|us|people|students|users|every\s+\w+|the\s+\w+)\s+(?:to\s+)?(?:cannot|can't|look|do|make|go|get|have|become|work|fail|lose|gain)\b/i.test(text)) {
    findings.push({ code: 'FEI23_RENDER_VERB', severity: 'warn', title: 'Verb after "render + object"', suggestion: '"Render + O" takes an adjective or noun (e.g., rendered them unable); use "make" or "prompt" before a verb.' });
  }
  if (/\b(?:discuss\s+about|emphasize\s+on|mention\s+about|marry\s+with)\b/i.test(text)) {
    findings.push({ code: 'ERRANT_PREP_REDUNDANT', severity: 'warn', title: 'Redundant preposition after transitive verb', suggestion: 'Use discuss / emphasize / mention / marry directly with an object—no about / on / with.' });
  }
  if (/\bsuggest\s+(?:him|her|them|us|me|people|students)\s+to\b/i.test(text)) {
    findings.push({ code: 'FEI23_SUGGEST_TO', severity: 'warn', title: 'Avoid "suggest sb to do"', suggestion: 'Use "suggest that sb (should) do" or "advise sb to do" instead.' });
  }
  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  const seen = new Set();
  for (const w of words) {
    if (COMMON_TYPOS[w] && !seen.has(w)) {
      seen.add(w);
      findings.push({ code: `SPELLING_${w.toUpperCase()}`, severity: 'info', title: `Possible typo: ${w} → ${COMMON_TYPOS[w]}`, suggestion: `Consider changing to "${COMMON_TYPOS[w]}".` });
    }
  }
  return findings;
}

export function attachLiveGrammarScanner(textareaEl, hostEl) {
  if (typeof document === 'undefined' || !textareaEl || !hostEl) return null;
  const box = document.createElement('div');
  box.className = 'yd-grammar-scanner';
  box.setAttribute('aria-live', 'polite');
  const renderFindings = () => {
    const issues = scanChineseEnglishErrors(textareaEl.value || '');
    box.innerHTML = '';
    if (!issues.length) { box.hidden = true; return; }
    box.hidden = false;
    const head = document.createElement('div');
    head.className = 'yd-grammar-head';
    head.textContent = `Live Grammar Pre-Check (${issues.length} quick fix${issues.length === 1 ? '' : 'es'} found)`;
    box.append(head);
    for (const issue of issues) {
      const chip = document.createElement('div');
      chip.className = `yd-grammar-chip is-${issue.severity}`;
      const strong = document.createElement('strong');
      strong.textContent = issue.title;
      const msg = document.createElement('span');
      msg.textContent = `: ${issue.suggestion}`;
      chip.append(strong, msg);
      box.append(chip);
    }
  };
  textareaEl.addEventListener('input', renderFindings);
  hostEl.append(box);
  renderFindings();
  return { element: box, refresh: renderFindings };
}

export function createThreeAnchorCueCard(cueObj = null) {
  if (typeof document === 'undefined' || !cueObj) return null;
  const anchors = Array.isArray(cueObj.anchors) ? cueObj.anchors.filter(Boolean).slice(0, 3) : [];
  if (!anchors.length) return null;
  const box = document.createElement('div');
  box.className = 'yd-three-anchor-card';
  const head = document.createElement('div');
  head.className = 'yd-three-anchor-head';
  head.textContent = `3-Anchor Off-Script Cues (${Number(cueObj.totalWords || anchors.join(' ').split(/\s+/).length)} words · No reading aloud)`;
  const row = document.createElement('div');
  row.className = 'yd-three-anchor-pills';
  anchors.forEach((a, idx) => {
    const pill = document.createElement('span');
    pill.className = 'yd-anchor-pill';
    pill.textContent = `${idx + 1}. ${a}`;
    row.append(pill);
  });
  box.append(head, row);
  return box;
}

export function createDeferredSelfCheckBar({ taskId, existing = null, onSave } = {}) {
  if (typeof document === 'undefined' || !taskId) return null;
  const state = {
    usedThreeAnchors: Boolean(existing?.usedThreeAnchors ?? existing?.used_three_anchors ?? false),
    reusedTargetWords: Boolean(existing?.reusedTargetWords ?? existing?.reused_target_words ?? false)
  };
  const wrap = document.createElement('div');
  wrap.className = 'yd-deferred-check-bar';
  wrap.dataset.taskId = String(taskId);
  const title = document.createElement('div');
  title.className = 'yd-deferred-check-title';
  title.textContent = 'Post-Recording 2-Point Self-Check (saved to Battle Report)';
  const mkCheck = (labelText, key) => {
    const lbl = document.createElement('label');
    lbl.className = 'yd-deferred-check-item';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = state[key];
    cb.addEventListener('change', () => {
      state[key] = cb.checked;
      onSave?.(taskId, { usedThreeAnchors: state.usedThreeAnchors, reusedTargetWords: state.reusedTargetWords, checkedAt: new Date().toISOString() });
    });
    const sp = document.createElement('span');
    sp.textContent = labelText;
    lbl.append(cb, sp);
    return lbl;
  };
  const row = document.createElement('div');
  row.className = 'yd-deferred-check-row';
  row.append(mkCheck('Expanded off-script from 3 anchors', 'usedThreeAnchors'), mkCheck('Reused today\'s target words/collocations', 'reusedTargetWords'));
  wrap.append(title, row);
  return wrap;
}
