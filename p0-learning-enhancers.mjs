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
      { word: 'pervade', core: '弥漫、笼罩整个空间/氛围（抽象情绪、气息为主）' },
      { word: 'permeate', core: '渗透、浸润进多孔介质或思想文化（缓慢渗入内部）' },
      { word: 'penetrate', core: '穿透、刺入、打入市场（突破物理屏障或阻力）' }
    ],
    contrast: 'A sense of unease pervaded the hall, while dampness permeated the walls and noise penetrated the closed doors.'
  },
  {
    words: ['affect', 'effect', 'afflict'],
    distinctions: [
      { word: 'affect', core: 'v. 影响（动作）；n. 情感' },
      { word: 'effect', core: 'n. 效果/影响；v. 促成实现' },
      { word: 'afflict', core: 'v. 折磨、使痛苦（疾病、灾祸）' }
    ],
    contrast: 'Chronic stress can affect sleep, produce a lasting effect on memory, and afflict people of all ages.'
  },
  {
    words: ['elicit', 'illicit', 'explicit'],
    distinctions: [
      { word: 'elicit', core: 'v. 引出、套出（回应、信息）' },
      { word: 'illicit', core: 'adj. 非法的、违禁的' },
      { word: 'explicit', core: 'adj. 明确的、直截了当的' }
    ],
    contrast: 'Her explicit question elicited an awkward silence regarding the illicit transaction.'
  },
  {
    words: ['compliment', 'complement', 'implement'],
    distinctions: [
      { word: 'compliment', core: '称赞、赞美（i = I like you）' },
      { word: 'complement', core: '互补、相辅相成（e = complete）' },
      { word: 'implement', core: 'v. 实施、落实（政策/方案）' }
    ],
    contrast: 'The two skills complement each other well, earning compliments after we implemented the new plan.'
  },
  {
    words: ['eminent', 'imminent', 'prominent'],
    distinctions: [
      { word: 'eminent', core: '杰出的、德高望重的（学者）' },
      { word: 'imminent', core: '迫在眉睫的、即将发生的' },
      { word: 'prominent', core: '显眼的、重要的、突出的' }
    ],
    contrast: 'An eminent scientist warned from a prominent stage that an energy shortage was imminent.'
  },
  {
    words: ['adapt', 'adopt', 'adept'],
    distinctions: [
      { word: 'adapt', core: 'v. 适应、改编（adapt to）' },
      { word: 'adopt', core: 'v. 采纳、收养（adopt a policy）' },
      { word: 'adept', core: 'adj. 熟练的、擅长的（adept at）' }
    ],
    contrast: 'Teams that are adept at learning quickly adopt new tools and adapt to shifting markets.'
  },
  {
    words: ['precede', 'proceed', 'exceed'],
    distinctions: [
      { word: 'precede', core: 'v. 先于、在……之前' },
      { word: 'proceed', core: 'v. 继续进行（proceed with）' },
      { word: 'exceed', core: 'v. 超过、超出预期' }
    ],
    contrast: 'A brief warm-up precedes the speech before we proceed to tasks that exceed our comfort zone.'
  },
  {
    words: ['discrete', 'discreet', 'decree'],
    distinctions: [
      { word: 'discrete', core: 'adj. 离散的、彼此独立的' },
      { word: 'discreet', core: 'adj. 谨慎的、低调的' },
      { word: 'decree', core: 'n./v. 法令、颁布命令' }
    ],
    contrast: 'Keep the two discrete files separate and remain discreet until the official decree is issued.'
  },
  {
    words: ['principal', 'principle', 'discipline'],
    distinctions: [
      { word: 'principal', core: 'adj. 主要的；n. 校长、本金' },
      { word: 'principle', core: 'n. 原则、原理' },
      { word: 'discipline', core: 'n. 自律、学科、纪律' }
    ],
    contrast: 'The principal reason for progress is sticking to one principle with daily discipline.'
  },
  {
    words: ['stationary', 'stationery', 'sanctuary'],
    distinctions: [
      { word: 'stationary', core: 'adj. 静止不动的（a = at rest）' },
      { word: 'stationery', core: 'n. 文具、信纸（e = envelope）' },
      { word: 'sanctuary', core: 'n. 避难所、保护区' }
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
        core: idx === 0 ? (item?.cue || item?.meaning || '本题目标词') : '高危形近干扰词，注意词根与搭配差异'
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
  title.textContent = `形近 / 近义三胞胎辨析：${triplet.words.join(' · ')}`;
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
    return '形态口诀 1（哑音 -e 脱落）：词尾不发音的 -e 遇元音后缀通常先去 e 再加后缀。';
  }
  if (/([bcdfghjklmnpqrstvwxyz])\1(?:ed|ing|er|en|ance|ence)/.test(exp)) {
    return '形态口诀 2（重读闭音节双写）：短元音 + 单辅音结尾且重音在尾音节时双写尾辅音（occur → occurred）。';
  }
  if (/(?:ies|ied|ier|iest|ily)$/.test(exp)) {
    return '形态口诀 3（辅音 + y 变 i）：辅音加 y 结尾变复数/过去式/副词时把 y 改为 i 再加后缀。';
  }
  if (/cei|ie|ei/.test(exp) && (/ie/.test(typ) || /ei/.test(typ))) {
    return '形态口诀 4（i 在 e 前，c 后除外）：常规拼 ie（achieve），紧跟在 c 后拼 ei（receive / perceive）。';
  }
  if (/^(?:ac|af|ag|al|ap|ar|as|at|col|com|con|cor|il|im|in|ir|oc|of|op|sub|suc|suf|sup|sur)/.test(exp) && /([a-z])\1/.test(exp.slice(0, 4))) {
    return '形态口诀 5（前缀同化双字母）：拉丁前缀遇同源词根首辅音会同化双写（accommodate / irresistible）。';
  }
  return '拼写建议：把红/橙标出的音节慢读 2 遍，再用音节对应字母重写。';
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
  legend.textContent = '绿字＝正确 · 红删＝多打 · 橙标＝漏字/错字/换位';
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
    findings.push({ code: 'FEI23_DESPITE_OF', severity: 'warn', title: '误用 despite of', suggestion: '直接用 despite + 名词/动名词，或改为 in spite of。' });
  } else if (/\bdespite\b/i.test(text) && !/\bdespite\s+the\s+fact\s+that\b/i.test(text)) {
    if (/\bdespite\s+(?:he|she|it|they|we|i|there|this|that)\s+(?:is|are|was|were|has|have|had|can|could|will|would|did|does|do|[a-z]+ed)\b/i.test(text)) {
      findings.push({ code: 'FEI23_DESPITE_CLAUSE', severity: 'warn', title: 'despite 后误接完整从句', suggestion: 'despite 后只能接名词/动名词；接从句请改用 although / even though。' });
    }
  }
  if (/\b(?:although|though|even\s+though)\b[^.?!;\n]{1,120}\bbut\b/i.test(text)) {
    findings.push({ code: 'FEI23_ALTHOUGH_BUT', severity: 'warn', title: 'although / though 与 but 连用', suggestion: '英文中 although/though 与 but 不能同句连用，去掉 but。' });
  }
  if (/,\s*(?:therefore|however|moreover|furthermore|consequently|nevertheless)\s*,/i.test(text)) {
    findings.push({ code: 'ERRANT_COMMA_SPLICE', severity: 'warn', title: '逗号拼接（, therefore/however/moreover,）', suggestion: '把连接副词前的逗号改为分号（;）或句号（.）。' });
  }
  if (/\brender(?:s|ed|ing)?\s+(?:it|them|us|people|students|users|every\s+\w+|the\s+\w+)\s+(?:to\s+)?(?:cannot|can't|look|do|make|go|get|have|become|work|fail|lose|gain)\b/i.test(text)) {
    findings.push({ code: 'FEI23_RENDER_VERB', severity: 'warn', title: 'render + 宾语后误接动词', suggestion: 'render + O 后只能接形容词/名词（如 rendered them attentive/unable），接动词请改用 make / prompt。' });
  }
  if (/\b(?:discuss\s+about|emphasize\s+on|mention\s+about|marry\s+with)\b/i.test(text)) {
    findings.push({ code: 'ERRANT_PREP_REDUNDANT', severity: 'warn', title: '及物动词后多加了介词', suggestion: 'discuss / emphasize / mention / marry 直接接宾语，不加 about / on / with。' });
  }
  if (/\bsuggest\s+(?:him|her|them|us|me|people|students)\s+to\b/i.test(text)) {
    findings.push({ code: 'FEI23_SUGGEST_TO', severity: 'warn', title: '误用 suggest sb to do', suggestion: '请改用 suggest that sb (should) do 或 advise sb to do。' });
  }
  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  const seen = new Set();
  for (const w of words) {
    if (COMMON_TYPOS[w] && !seen.has(w)) {
      seen.add(w);
      findings.push({ code: `SPELLING_${w.toUpperCase()}`, severity: 'info', title: `疑似拼写笔误：${w} → ${COMMON_TYPOS[w]}`, suggestion: `建议改为 ${COMMON_TYPOS[w]}。` });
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
    head.textContent = `本地实时语病预检（发现 ${issues.length} 处可立即自改）`;
    box.append(head);
    for (const issue of issues) {
      const chip = document.createElement('div');
      chip.className = `yd-grammar-chip is-${issue.severity}`;
      const strong = document.createElement('strong');
      strong.textContent = issue.title;
      const msg = document.createElement('span');
      msg.textContent = `：${issue.suggestion}`;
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
  head.textContent = `三锚点脱稿提示（共 ${Number(cueObj.totalWords || anchors.join(' ').split(/\s+/).length)} 词 · 严禁念稿）`;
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
  title.textContent = '录后 2 项延时自检（自动写入持久化战报）';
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
  row.append(mkCheck('用了 3 个锚点脱稿展开', 'usedThreeAnchors'), mkCheck('主动复用了今日目标词/搭配', 'reusedTargetWords'));
  wrap.append(title, row);
  return wrap;
}
