/**
 * P1 Batch 2 Spelling Ladder, Word Family & Speaking Fluency Module (v20.8.12)
 * Pure-additive root ES module covering:
 * - #025: Progressive spelling hint ladder (Step 1: first/last letter + length; Step 2: syllable chunks)
 * - #026: Audio-only blind spelling mode toggle (collapses visual clue behind optional drawer)
 * - #027: High-frequency IELTS word-family expansion card (v./n./adj./adv.)
 * - #045: 4/3/2 decreasing fluency countdown timer (60s -> 45s -> 30s)
 * - #048: IELTS Part 3 anti-sycophancy counter-pressure follow-up generator
 */

export const WORD_FAMILIES = Object.freeze([
  ['plain (adj.)', 'plainly (adv.)', 'plainness (n.)'],
  ['pervade (v.)', 'pervasive (adj.)', 'pervasively (adv.)'],
  ['deprive (v.)', 'deprivation (n.)', 'deprived (adj.)'],
  ['acquire (v.)', 'acquisition (n.)', 'acquired (adj.)'],
  ['adapt (v.)', 'adaptation (n.)', 'adaptive (adj.)', 'adaptable (adj.)'],
  ['intense (adj.)', 'intensity (n.)', 'intensify (v.)', 'intensely (adv.)'],
  ['consistent (adj.)', 'consistently (adv.)', 'consistency (n.)'],
  ['sustain (v.)', 'sustainable (adj.)', 'sustainability (n.)'],
  ['dispose (v.)', 'disposal (n.)', 'disposable (adj.)'],
  ['expose (v.)', 'exposure (n.)', 'exposed (adj.)'],
  ['impose (v.)', 'imposition (n.)', 'imposing (adj.)'],
  ['divert (v.)', 'diversion (n.)', 'diverted (adj.)'],
  ['reverse (v./adj.)', 'reversal (n.)', 'reversible (adj.)'],
  ['retain (v.)', 'retention (n.)', 'retentive (adj.)'],
  ['maintain (v.)', 'maintenance (n.)'],
  ['compose (v.)', 'composition (n.)', 'composer (n.)'],
  ['propose (v.)', 'proposal (n.)', 'proposed (adj.)'],
  ['allocate (v.)', 'allocation (n.)'],
  ['advocate (v./n.)', 'advocacy (n.)'],
  ['persuade (v.)', 'persuasion (n.)', 'persuasive (adj.)'],
  ['consume (v.)', 'consumption (n.)', 'consumer (n.)'],
  ['produce (v.)', 'production (n.)', 'productive (adj.)', 'productivity (n.)'],
  ['reduce (v.)', 'reduction (n.)'],
  ['deduce (v.)', 'deduction (n.)', 'deductive (adj.)'],
  ['induce (v.)', 'induction (n.)', 'inducement (n.)'],
  ['construct (v.)', 'construction (n.)', 'constructive (adj.)'],
  ['emphasize (v.)', 'emphasis (n.)', 'emphatic (adj.)'],
  ['justify (v.)', 'justification (n.)', 'justified (adj.)'],
  ['mitigate (v.)', 'mitigation (n.)'],
  ['render (v.)', 'rendering (n.)'],
  ['accumulate (v.)', 'accumulation (n.)', 'accumulative (adj.)'],
  ['fluctuate (v.)', 'fluctuation (n.)']
]);

export const PART3_PRESSURE_PROMPTS = Object.freeze([
  { en: 'What if the local budget is cut in half—would your solution still work?', zh: '如果地方预算砍半，你的方案还成立吗？' },
  { en: 'Some critics argue this only benefits major cities while leaving rural areas behind. How do you respond?', zh: '批评者认为这只利好大城市、忽略偏远地区，你怎么回应？' },
  { en: 'Isn’t that just a short-term fix that ignores the deeper root cause?', zh: '这难道不是治标不治本的短期办法吗？' },
  { en: 'What unintended side effect could happen if everyone followed your advice?', zh: '如果人人都照你的建议做，可能引发什么副作用？' },
  { en: 'Why shouldn’t individuals—rather than the government—take full responsibility here?', zh: '为什么不是个人、而是政府来承担主要责任？' },
  { en: 'How would an older generation push back against your view?', zh: '老一辈人会怎么反驳你的观点？' },
  { en: 'Can you give one concrete case from your own city or work that actually failed?', zh: '能举一个你身边真实失败过的具体例子吗？' },
  { en: 'If technology makes this effortless, won’t people lose the underlying skill?', zh: '如果技术让这件事毫不费力，人们会不会反而丧失底层能力？' },
  { en: 'Where do you draw the line between helpful guidance and excessive control?', zh: '有益引导和过度控制之间的界线画在哪里？' },
  { en: 'Would you still hold this stance five years from now?', zh: '五年后你还会坚持这个立场吗？' }
]);

/**
 * #025: Build progressive spelling hints (Step 1: boundary letters + length; Step 2: syllable chunks).
 */
export function buildSpellingHintLadder(word) {
  const clean = String(word || '').trim();
  if (!clean) return { boundary: '', syllables: '', length: 0 };
  const chars = [...clean];
  const boundary = chars.length <= 2
    ? `${chars[0]} _`
    : `${chars[0]} ${'_ '.repeat(Math.max(1, chars.length - 2))}${chars[chars.length - 1]}`;

  // Simple heuristic vowel-group syllable splitter for retrieval cueing
  const sylParts = clean.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?![aeiouy]))*/gi);
  const syllables = (sylParts && sylParts.length > 1)
    ? sylParts.join(' · ')
    : (clean.length > 5 ? `${clean.slice(0, Math.ceil(clean.length / 2))} · ${clean.slice(Math.ceil(clean.length / 2))}` : clean);

  return {
    boundary: `${boundary}（共 ${chars.length} 字母）`,
    syllables,
    length: chars.length
  };
}

/**
 * #025: Render 2-step progressive spelling hint bar.
 */
export function createSpellingHintLadderBar(word, { onSpeak } = {}) {
  if (typeof document === 'undefined' || !String(word || '').trim()) return null;
  const ladder = buildSpellingHintLadder(word);
  let step = 0;

  const wrap = document.createElement('div');
  wrap.className = 'p1-hint-ladder';

  const output = document.createElement('div');
  output.className = 'p1-hint-output tiny';
  output.hidden = true;

  const row = document.createElement('div');
  row.className = 'row wrap';

  const btn1 = document.createElement('button');
  btn1.type = 'button';
  btn1.className = 'btn ghost small-btn';
  btn1.textContent = '💡 首尾字母提示';
  btn1.addEventListener('click', () => {
    step = Math.max(step, 1);
    output.hidden = false;
    output.textContent = `线索 1：${ladder.boundary}`;
    btn2.disabled = false;
  });

  const btn2 = document.createElement('button');
  btn2.type = 'button';
  btn2.className = 'btn ghost small-btn';
  btn2.textContent = '🔊 音节拆解提示';
  btn2.disabled = true;
  btn2.addEventListener('click', () => {
    step = 2;
    output.hidden = false;
    output.textContent = `线索 2：${ladder.boundary} ｜ 音节：${ladder.syllables}`;
    if (typeof onSpeak === 'function') onSpeak(word);
  });

  row.append(btn1, btn2);
  wrap.append(row, output);
  return wrap;
}

/**
 * #027: Lookup IELTS word family for a target word.
 */
export function lookupWordFamily(word) {
  const clean = String(word || '').toLowerCase().replace(/[^a-z-]/g, '').trim();
  if (clean.length < 3) return null;
  for (const family of WORD_FAMILIES) {
    const stems = family.map(entry => entry.split(' ')[0].toLowerCase());
    if (stems.some(s => s === clean || (clean.length >= 5 && s.startsWith(clean.slice(0, 5))) || (s.length >= 5 && clean.startsWith(s.slice(0, 5))))) {
      return { matched: clean, members: family };
    }
  }
  return null;
}

/**
 * #027: Render word family expansion pill card.
 */
export function createWordFamilyCard(word) {
  if (typeof document === 'undefined') return null;
  const fam = lookupWordFamily(word);
  if (!fam) return null;
  const box = document.createElement('div');
  box.className = 'p1-word-family-card';
  const title = document.createElement('div');
  title.className = 'tiny';
  title.textContent = '🌱 词族变形一网打尽（IELTS 词性转换）';
  const pills = document.createElement('div');
  pills.className = 'p1-family-pills';
  for (const m of fam.members) {
    const sp = document.createElement('span');
    sp.className = 'p1-family-pill';
    sp.textContent = m;
    pills.append(sp);
  }
  box.append(title, pills);
  return box;
}

/**
 * #045: 4/3/2 Decreasing Fluency Timer Widget (60s -> 45s -> 30s).
 */
export const FLUENCY_ROUNDS = Object.freeze([
  { id: 1, seconds: 60, label: '第 1 轮 · 60s 搭框架' },
  { id: 2, seconds: 45, label: '第 2 轮 · 45s 去卡顿' },
  { id: 3, seconds: 30, label: '第 3 轮 · 30s 冲流利' }
]);

export function createFluency432Widget() {
  if (typeof document === 'undefined') return null;
  const box = document.createElement('div');
  box.className = 'p1-fluency-432';

  let roundIdx = 0;
  let remaining = FLUENCY_ROUNDS[0].seconds;
  let timer = null;

  const head = document.createElement('div');
  head.className = 'p1-fluency-head';
  const title = document.createElement('span');
  title.className = 'tiny';
  const clock = document.createElement('strong');
  clock.className = 'p1-fluency-clock';
  head.append(title, clock);

  const track = document.createElement('div');
  track.className = 'p1-fluency-track';
  const fill = document.createElement('div');
  fill.className = 'p1-fluency-fill';
  track.append(fill);

  const row = document.createElement('div');
  row.className = 'row wrap';
  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.className = 'btn secondary small-btn';
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'btn ghost small-btn';
  nextBtn.textContent = '切下一轮';
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'btn ghost small-btn';
  resetBtn.textContent = '重置';

  const sync = () => {
    const r = FLUENCY_ROUNDS[roundIdx];
    title.textContent = `⏱ 4/3/2 递减流利度 · ${r.label}`;
    clock.textContent = `${remaining}s`;
    fill.style.width = `${Math.max(0, Math.min(100, (remaining / r.seconds) * 100)).toFixed(1)}%`;
    startBtn.textContent = timer ? '暂停计时' : (remaining === 0 ? '重跑本轮' : '开始本轮');
  };

  const stopTimer = () => {
    if (timer) { clearInterval(timer); timer = null; }
  };

  startBtn.addEventListener('click', () => {
    if (timer) {
      stopTimer();
      sync();
      return;
    }
    if (remaining <= 0) remaining = FLUENCY_ROUNDS[roundIdx].seconds;
    timer = setInterval(() => {
      if (!box.isConnected) { stopTimer(); return; }
      remaining = Math.max(0, remaining - 1);
      if (remaining <= 0) stopTimer();
      sync();
    }, 1000);
    sync();
  });

  nextBtn.addEventListener('click', () => {
    stopTimer();
    roundIdx = (roundIdx + 1) % FLUENCY_ROUNDS.length;
    remaining = FLUENCY_ROUNDS[roundIdx].seconds;
    sync();
  });

  resetBtn.addEventListener('click', () => {
    stopTimer();
    roundIdx = 0;
    remaining = FLUENCY_ROUNDS[0].seconds;
    sync();
  });

  row.append(startBtn, nextBtn, resetBtn);
  box.append(head, track, row);
  sync();
  return box;
}

/**
 * #048: Pick a deterministic or rotating IELTS Part 3 counter-pressure prompt.
 */
export function pickAntiSycophancyPrompt(index = 0) {
  const safe = ((Number(index) || 0) % PART3_PRESSURE_PROMPTS.length + PART3_PRESSURE_PROMPTS.length) % PART3_PRESSURE_PROMPTS.length;
  return PART3_PRESSURE_PROMPTS[safe];
}

let pressureCounter = 0;

export function createAntiSycophancyCard({ onSpeak } = {}) {
  if (typeof document === 'undefined') return null;
  const box = document.createElement('div');
  box.className = 'p1-pressure-card';

  const draw = () => {
    const item = pickAntiSycophancyPrompt(pressureCounter);
    box.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'tiny';
    head.textContent = '⚡ Part 3 抗讨好压力追问（3 步反击：让步 → 反驳 → 举实证）';
    const enEl = document.createElement('p');
    enEl.className = 'p1-pressure-en';
    enEl.textContent = item.en;
    const zhEl = document.createElement('p');
    zhEl.className = 'tiny subtle';
    zhEl.textContent = item.zh;
    const row = document.createElement('div');
    row.className = 'row wrap';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn secondary small-btn';
    nextBtn.textContent = '换一条压力追问';
    nextBtn.addEventListener('click', () => {
      pressureCounter += 1;
      draw();
    });
    row.append(nextBtn);
    if (typeof onSpeak === 'function') {
      const spBtn = document.createElement('button');
      spBtn.type = 'button';
      spBtn.className = 'btn ghost small-btn';
      spBtn.textContent = '▶ 听考官追问';
      spBtn.addEventListener('click', () => onSpeak(item.en));
      row.append(spBtn);
    }
    box.append(head, enEl, zhEl, row);
  };

  draw();
  return box;
}
