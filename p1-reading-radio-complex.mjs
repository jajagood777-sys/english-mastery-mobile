/**
 * P1 Batch 3 Reading Target Strip, Radio Sleep/YouGlish & Complex 3-Step Skeleton (v20.8.23)
 * Pure-additive root ES module covering:
 * - #032: Reading target-word tracking pill strip (up to 18 bold/pack words, tap to jump to paragraph)
 * - #055: Bedtime Radio 10/15/20-minute sleep fadeout timer
 * - #057: YouGlish US/UK native pronunciation A/B calibration link for current radio word/phrase
 * - #062: Complex sentence 3-step skeleton builder (Connector + Subordinate Clause + Main Clause)
 */

/**
 * #032: Extract up to 18 unique target words (bold **word** + matchedPackWords) with first paragraph index.
 */
export function extractReadingTargetWords(paragraphs = [], matchedPackWords = [], limit = 18) {
  const paras = Array.isArray(paragraphs) ? paragraphs : [];
  const seen = new Map();

  for (let idx = 0; idx < paras.length; idx++) {
    const text = String(paras[idx] || '');
    const boldRe = /\*\*([A-Za-z][A-Za-z' -]{1,36})\*\*/g;
    let m;
    while ((m = boldRe.exec(text)) !== null) {
      const word = m[1].trim();
      const key = word.toLowerCase();
      if (word.length >= 2 && !seen.has(key)) {
        seen.set(key, { word, paragraphIndex: idx, source: 'bold' });
      }
      if (seen.size >= limit) break;
    }
    if (seen.size >= limit) break;
  }

  for (const raw of (Array.isArray(matchedPackWords) ? matchedPackWords : [])) {
    if (seen.size >= limit) break;
    const word = String(raw || '').trim();
    const key = word.toLowerCase();
    if (!word || seen.has(key)) continue;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'i');
    const pIdx = paras.findIndex(p => re.test(String(p || '')));
    if (pIdx >= 0) {
      seen.set(key, { word, paragraphIndex: pIdx, source: 'pack' });
    }
  }

  return [...seen.values()].slice(0, limit);
}

/**
 * #032: Render clickable target-word pill strip for Reading page.
 */
export function createReadingTargetPillStrip(paragraphs = [], matchedPackWords = []) {
  if (typeof document === 'undefined') return null;
  const targets = extractReadingTargetWords(paragraphs, matchedPackWords, 18);
  if (!targets.length) return null;

  const box = document.createElement('div');
  box.className = 'p1-reading-target-strip';
  const head = document.createElement('div');
  head.className = 'tiny';
  head.textContent = `🎯 Chapter Target Words (${targets.length} words — tap to jump to paragraph)`;

  const pills = document.createElement('div');
  pills.className = 'p1-target-pills';
  for (const t of targets) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'p1-target-pill';
    b.textContent = t.word;
    b.title = `Jump to paragraph ${t.paragraphIndex + 1}`;
    b.addEventListener('click', () => {
      const targetPara = document.querySelector(`#reading-article .reading-paragraph[data-paragraph-index="${t.paragraphIndex}"]`)
        || document.querySelectorAll('#reading-article .reading-paragraph')[t.paragraphIndex];
      if (targetPara) {
        targetPara.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetPara.classList.add('p1-para-pulse');
        setTimeout(() => targetPara.classList.remove('p1-para-pulse'), 1400);
      }
    });
    pills.append(b);
  }
  box.append(head, pills);
  return box;
}

/**
 * #057: Build safe YouGlish US/UK native audio calibration URL.
 */
export function buildYouglishUrl(rawText, accent = 'us') {
  const clean = String(rawText || '')
    .replace(/\/[^/]+\//g, ' ')
    .replace(/[^A-Za-z'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return null;
  const words = clean.split(' ').filter(Boolean).slice(0, 4).join(' ');
  if (!words) return null;
  const safeAccent = accent === 'uk' ? 'uk' : 'us';
  return `https://youglish.com/pronounce/${encodeURIComponent(words)}/english/${safeAccent}`;
}

let sleepDeadlineMs = 0;
let sleepTimeoutId = null;

export function clearRadioSleepTimer() {
  sleepDeadlineMs = 0;
  if (sleepTimeoutId) {
    clearTimeout(sleepTimeoutId);
    sleepTimeoutId = null;
  }
}

export function getRadioSleepRemainingMin() {
  if (!sleepDeadlineMs) return 0;
  const leftMs = sleepDeadlineMs - Date.now();
  return leftMs > 0 ? Math.ceil(leftMs / 60000) : 0;
}

export function scheduleRadioSleepTimer(minutes, onExpire) {
  clearRadioSleepTimer();
  const mins = Math.max(1, Number(minutes) || 0);
  if (!mins) return 0;
  sleepDeadlineMs = Date.now() + mins * 60000;
  sleepTimeoutId = setTimeout(() => {
    clearRadioSleepTimer();
    if (typeof onExpire === 'function') onExpire();
  }, mins * 60000);
  return mins;
}

/**
 * #055 + #057: Render bedtime sleep timer & YouGlish native calibration bar inside Pocket Radio.
 */
export function createRadioSleepAndYouglishBar({ currentTerm = '', onSleepExpire, onUpdate } = {}) {
  if (typeof document === 'undefined') return null;
  const wrap = document.createElement('div');
  wrap.className = 'p1-radio-extra-bar';

  const leftMin = getRadioSleepRemainingMin();
  const sleepRow = document.createElement('div');
  sleepRow.className = 'row wrap';
  const lbl = document.createElement('span');
  lbl.className = 'tiny';
  lbl.textContent = leftMin > 0 ? `🌙 Sleep timer: pausing in ~${leftMin} min` : '🌙 Sleep timer:';
  sleepRow.append(lbl);

  for (const m of [10, 15, 20]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ghost small-btn';
    b.textContent = `${m}m`;
    b.addEventListener('click', () => {
      scheduleRadioSleepTimer(m, onSleepExpire);
      if (typeof onUpdate === 'function') onUpdate(`Sleep timer set: radio will pause in ${m} min.`);
    });
    sleepRow.append(b);
  }
  if (leftMin > 0) {
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn ghost small-btn';
    cancel.textContent = 'Cancel';
    cancel.addEventListener('click', () => {
      clearRadioSleepTimer();
      if (typeof onUpdate === 'function') onUpdate('Sleep timer canceled.');
    });
    sleepRow.append(cancel);
  }
  wrap.append(sleepRow);

  const ygUrl = buildYouglishUrl(currentTerm, 'us');
  if (ygUrl) {
    const linkRow = document.createElement('div');
    linkRow.className = 'row wrap';
    const a = document.createElement('a');
    a.className = 'p1-youglish-link tiny';
    a.href = ygUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = '🎙 Check Native Intonation on YouGlish ↗';
    linkRow.append(a);
    wrap.append(linkRow);
  }

  return wrap;
}

/**
 * #062: Compose a grammatical complex sentence from 3 guided parts.
 */
export function composeThreeStepSentence(connector, subClause, mainClause) {
  const c = String(connector || '').trim();
  const sub = String(subClause || '').trim().replace(/[,;.]+$/, '');
  const main = String(mainClause || '').trim().replace(/^[,;.\s]+/, '');
  if (!sub && !main) return '';
  if (!c) return [sub, main].filter(Boolean).join(', ') + (/[.!?]$/.test(main || sub) ? '' : '.');
  const first = `${c} ${sub}`.trim();
  const body = main ? `${first}, ${main}` : first;
  return /[.!?]$/.test(body) ? body : `${body}.`;
}

/**
 * #062: Mount non-intrusive 3-step complex sentence skeleton builder above a target textarea.
 */
export function mountComplexSkeletonHelper(textareaEl) {
  if (typeof document === 'undefined' || !textareaEl || textareaEl.dataset.p1SkeletonBound === '1') return null;
  textareaEl.dataset.p1SkeletonBound = '1';

  const details = document.createElement('details');
  details.className = 'p1-skeleton-helper';
  const sum = document.createElement('summary');
  sum.textContent = '🧩 3-Step Clause Builder (Connector + Subordinate + Main Clause)';
  details.append(sum);

  const grid = document.createElement('div');
  grid.className = 'p1-skeleton-grid';

  const sel = document.createElement('select');
  sel.className = 'select';
  for (const conn of ['Although', 'While', 'Because', 'Since', 'Whereas', 'Even though', 'Provided that', 'Unless']) {
    const opt = document.createElement('option');
    opt.value = conn;
    opt.textContent = conn;
    sel.append(opt);
  }

  const subIn = document.createElement('input');
  subIn.type = 'text';
  subIn.className = 'input';
  subIn.autocomplete = 'off';
  subIn.autocorrect = 'off';
  subIn.setAttribute('autocorrect', 'off');
  subIn.autocapitalize = 'none';
  subIn.spellcheck = false;
  subIn.placeholder = '2. Subordinate clause (e.g., the schedule is tight)';

  const mainIn = document.createElement('input');
  mainIn.type = 'text';
  mainIn.className = 'input';
  mainIn.autocomplete = 'off';
  mainIn.autocorrect = 'off';
  mainIn.setAttribute('autocorrect', 'off');
  mainIn.autocapitalize = 'none';
  mainIn.spellcheck = false;
  mainIn.placeholder = '3. Main clause (e.g., I still keep daily study steady)';

  const applyBtn = document.createElement('button');
  applyBtn.type = 'button';
  applyBtn.className = 'btn secondary small-btn';
  applyBtn.textContent = '✨ Combine & Fill Input';
  applyBtn.addEventListener('click', () => {
    const sentence = composeThreeStepSentence(sel.value, subIn.value, mainIn.value);
    if (!sentence) return;
    textareaEl.value = sentence;
    textareaEl.dispatchEvent(new Event('input', { bubbles: true }));
    textareaEl.focus();
  });
  subIn.addEventListener('keydown', (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); mainIn.focus(); } });
  mainIn.addEventListener('keydown', (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); applyBtn.click(); } });

  grid.append(sel, subIn, mainIn, applyBtn);
  details.append(grid);
  textareaEl.parentElement?.insertBefore(details, textareaEl);
  return details;
}
