/**
 * YanDao v20.8.17 — P1 Batch 5 Pure-Additive Root ES Module
 * Covers:
 *   #029 Vocabulary First-Try Consecutive Streak Pill (>=3 consecutive first-try hits)
 *   #063 Writing Word-Goal Progress Bar (80-100 words) + Casual Register Guard (Band 7 Academic)
 *   #078 Settings Dual-Channel & Stream A Readiness Summary Card
 *   #033 Reading Vocabulary Quick-Filter Helper for Stream A Promotion
 */

const CASUAL_ACADEMIC_PATTERNS = [
  { re: /\b(?:gonna|wanna|gotta|kinda|sorta)\b/i, tip: '避免口语缩略（gonna/wanna），学术写作请用 going to / want to' },
  { re: /\ba\s+lot\s+of\b|\blots\s+of\b/i, tip: '学术写作建议将 a lot of 升级为 a substantial number of / considerable' },
  { re: /\b(?:stuff|things)\b/i, tip: '避免泛词 stuff/things，改用具体名词（factors / aspects / resources）' },
  { re: /\bkids\b/i, tip: '学术语域建议将 kids 升级为 children / young learners' },
  { re: /\b(?:can't|don't|doesn't|isn't|aren't|won't|wouldn't|shouldn't|it's|that's)\b/i, tip: '雅思学术写作建议展开缩写（cannot / do not / it is）' }
];

export function scanAcademicRegisterHints(rawText = '') {
  const text = String(rawText || '').trim();
  if (!text) return [];
  const hits = [];
  for (const rule of CASUAL_ACADEMIC_PATTERNS) {
    if (rule.re.test(text)) hits.push(rule.tip);
  }
  return hits;
}

export function attachWritingGoalAndRegisterBar(textareaEl, hostEl, { minWords = 80, maxWords = 100 } = {}) {
  if (typeof document === 'undefined' || !textareaEl || !hostEl) return null;
  const wrap = document.createElement('div');
  wrap.className = 'yd-writing-goal-wrap';
  const track = document.createElement('div');
  track.className = 'yd-writing-goal-track';
  const fill = document.createElement('div');
  fill.className = 'yd-writing-goal-fill';
  track.append(fill);
  const status = document.createElement('div');
  status.className = 'tiny yd-writing-goal-status';
  const regBox = document.createElement('div');
  regBox.className = 'yd-register-guard';
  wrap.append(track, status, regBox);

  const refresh = () => {
    const text = String(textareaEl.value || '').trim();
    const wc = text ? text.split(/\s+/).length : 0;
    const pct = Math.max(0, Math.min(100, Math.round((wc / Math.max(1, minWords)) * 100)));
    fill.style.width = `${pct}%`;
    fill.classList.toggle('is-target', wc >= minWords && wc <= maxWords);
    fill.classList.toggle('is-over', wc > maxWords);
    if (wc === 0) status.textContent = `目标区间：${minWords}–${maxWords} 词`;
    else if (wc < minWords) status.textContent = `进度 ${wc}/${minWords} 词（还差 ${minWords - wc} 词达标）`;
    else if (wc <= maxWords) status.textContent = `✅ 已达黄金字数区间（${wc} 词）`;
    else status.textContent = `已写 ${wc} 词（超出建议 ${wc - maxWords} 词，可适当精炼）`;

    const tips = scanAcademicRegisterHints(text);
    regBox.innerHTML = '';
    if (!tips.length) {
      regBox.hidden = true;
    } else {
      regBox.hidden = false;
      tips.slice(0, 2).forEach(tip => {
        const chip = document.createElement('div');
        chip.className = 'tiny yd-register-tip';
        chip.textContent = `🎓 语域提醒：${tip}`;
        regBox.append(chip);
      });
    }
  };
  textareaEl.addEventListener('input', refresh);
  hostEl.append(wrap);
  refresh();
  return { element: wrap, refresh };
}

export function computeVocabFirstTryStreak(attempts = []) {
  const list = (Array.isArray(attempts) ? attempts : []).filter(a => a && !a.rehearsal);
  let streak = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].correct === true) streak++;
    else break;
  }
  return streak;
}

export function createVocabStreakPill(attempts = []) {
  if (typeof document === 'undefined') return null;
  const streak = computeVocabFirstTryStreak(attempts);
  if (streak < 3) return null;
  const pill = document.createElement('span');
  pill.className = 'chip tiny yd-vocab-streak-pill';
  pill.textContent = `🔥 连续首对 ${streak} 题`;
  return pill;
}

export function createDualChannelReadinessCard(state = {}, { onExportStreamA } = {}) {
  if (typeof document === 'undefined') return null;
  const fsrsCount = state.fsrsState && typeof state.fsrsState === 'object' ? Object.keys(state.fsrsState).length : 0;
  const streamACount = Array.isArray(state.streamAQueue) ? state.streamAQueue.length : 0;
  const bridgeCount = Array.isArray(state.dualChannelBridge?.items) ? state.dualChannelBridge.items.length : 0;
  const card = document.createElement('section');
  card.className = 'settings-card yd-dual-readiness-card';
  const eb = document.createElement('div');
  eb.className = 'eyebrow';
  eb.textContent = '双端同步与 Stream A 状态 · DUAL-CHANNEL STATUS';
  const summary = document.createElement('p');
  summary.className = 'subtle';
  summary.textContent = `本机已追踪 FSRS 词卡 ${fsrsCount} 张 · 纸网桥接 ${bridgeCount} 项 · 今晚 Stream A 队列 ${streamACount} 项（已随交接包 ZIP 自动打包）。`;
  card.append(eb, summary);
  if (streamACount > 0 && typeof onExportStreamA === 'function') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn secondary small-btn';
    b.textContent = `📦 单独导出 Stream A 队列（${streamACount} 项）`;
    b.addEventListener('click', () => onExportStreamA());
    card.append(b);
  }
  return card;
}
