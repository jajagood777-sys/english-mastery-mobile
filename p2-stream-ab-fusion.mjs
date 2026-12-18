// p2-stream-ab-fusion.mjs — v22.4.5
// Brings Stream A memory hooks, Stream B half-word C-Test active recall,
// and Stream A/B 3-Red-Light + Side-by-Side Surgery into YanDao mobile stages with zero UI bloat.

import { CONTRACTIONS_MAP, PERSONAL_SLIP_RULES } from './p1-ielts-writing-preflight.mjs';

const COMMON_PREFIXES = ['counter', 'under', 'over', 'inter', 'trans', 'super', 'multi', 'micro', 'anti', 'auto', 'semi', 'fore', 'post', 'pre', 'pro', 'sub', 'dis', 'mis', 'non', 'out', 're', 'un', 'in', 'im', 'ir', 'il', 'ex', 'de', 'co'];
const COMMON_SUFFIXES = ['ation', 'ition', 'ment', 'ness', 'able', 'ible', 'ious', 'eous', 'tion', 'sion', 'tive', 'sive', 'ance', 'ence', 'ship', 'less', 'ward', 'wise', 'ize', 'ise', 'ify', 'ful', 'ous', 'ive', 'ary', 'ory', 'al', 'ic', 'ly', 'er', 'or'];

/**
 * Derive a crisp 1-line Stream A memory hook for any vocabulary task.
 * Prefers pack-provided memoryHook/mnemonic; otherwise derives real morpheme/spelling/contrast cues.
 */
export function buildStreamAMemoryHook(task = {}) {
  const explicit = String(task.memoryHook || task.mnemonic || task.streamAHook || '').trim();
  if (explicit) return { tactic: 'Pack Memory Hook', text: explicit };

  const rawWord = String(task.target || '').trim();
  const word = rawWord.toLowerCase();
  if (!word) return null;

  // 1. Morphological prefix/root/suffix weld
  if (/^[a-z]{6,}$/.test(word)) {
    const pre = COMMON_PREFIXES.find(p => word.startsWith(p) && word.length - p.length >= 4) || '';
    const remAfterPre = pre ? word.slice(pre.length) : word;
    const suf = COMMON_SUFFIXES.find(s => remAfterPre.endsWith(s) && remAfterPre.length - s.length >= 3) || '';
    const root = suf ? remAfterPre.slice(0, remAfterPre.length - suf.length) : remAfterPre;
    if (pre || suf) {
      const parts = [pre ? `${pre}-` : '', root, suf ? `-${suf}` : ''].filter(Boolean).join(' + ');
      return {
        tactic: 'Morpheme Weld',
        text: `Break into chunks: ${parts} — anchor the core root "${root}" first.`,
      };
    }
  }

  // 2. Double-consonant or tricky digraph spelling trap
  const dbl = word.match(/([a-z])\1/);
  if (dbl) {
    return {
      tactic: 'Spelling Trap Alert',
      text: `Watch the double "${dbl[1]}${dbl[1]}" in "${rawWord}" — picture the twin letters standing together.`,
    };
  }
  if (/ie|ei/.test(word)) {
    return {
      tactic: 'Digraph Lock',
      text: `Lock the vowel pair order in "${rawWord}" (${word.includes('ei') ? 'e-i' : 'i-e'}) by saying the stressed syllable aloud.`,
    };
  }

  // 3. Sense-anchor fallback
  const sense = String(task.targetSense || '').trim();
  if (sense) {
    return {
      tactic: '1-Second Anchor',
      text: `Bind "${rawWord}" directly to: ${sense}. Say it once in your own 5-word sentence.`,
    };
  }
  return {
    tactic: 'Active Anchor',
    text: `Picture one real scene from your day and attach "${rawWord}" to it aloud.`,
  };
}

/**
 * Build a Stream B C-Test half-word active recall prompt (zero word bank).
 */
export function buildStreamBCTestDrill(word = '', exampleSentence = '') {
  const cleanWord = String(word || '').trim();
  if (!cleanWord || cleanWord.length < 3 || /\s/.test(cleanWord)) return null;
  const keepLen = Math.max(2, Math.floor(cleanWord.length / 2));
  const prefix = cleanWord.slice(0, keepLen);
  const missingTail = cleanWord.slice(keepLen);
  const mask = `${prefix}${'_'.repeat(Math.max(2, missingTail.length))}`;

  let sentencePrompt = '';
  let matchedSurface = cleanWord;
  const cleanEx = String(exampleSentence || '').trim();
  if (cleanEx) {
    const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const reAll = new RegExp(`\\b${escaped}[a-z]*\\b`, 'gi');
    const firstMatch = cleanEx.match(reAll);
    if (firstMatch && firstMatch.length) {
      matchedSurface = firstMatch[0];
      sentencePrompt = cleanEx.replace(reAll, mask);
    }
  }
  if (!sentencePrompt) {
    sentencePrompt = `Complete the word from memory: ${mask}`;
  }

  const surfaceTail = matchedSurface.toLowerCase().startsWith(prefix.toLowerCase())
    ? matchedSurface.slice(prefix.length)
    : missingTail;

  return {
    word: cleanWord,
    matchedSurface,
    prefix,
    missingTail,
    mask,
    sentencePrompt,
    check(userInput) {
      const norm = (s) => String(s || '')
        .replace(/[\u2018\u2019\u201A\u201B\u02BC\uFF07]/g, "'")
        .trim()
        .replace(/^[.,!?;:"'()\[\]]+|[.,!?;:"'()\[\]]+$/g, '')
        .toLowerCase();
      const raw = norm(userInput);
      if (!raw) return false;
      const targetLower = norm(cleanWord);
      const surfaceLower = norm(matchedSurface);
      const prefixLower = norm(prefix);
      const tailLower = norm(missingTail);
      const surfaceTailLower = norm(surfaceTail);
      return raw === targetLower
        || raw === surfaceLower
        || raw === tailLower
        || raw === surfaceTailLower
        || `${prefixLower}${raw}` === targetLower
        || `${prefixLower}${raw}` === surfaceLower;
    },
  };
}

/**
 * Analyze a writing/grammar draft against Caleb's Stream A/B 3-Red-Light checklist
 * and produce concrete Side-by-Side Surgery fixes (① Draft vs ❶ Band 7.5+ Fix).
 */
export function analyzeThreeRedLights(text = '') {
  // v22.4.5: Normalize iOS smart/curly apostrophes so contractions are reliably caught
  const src = String(text || '').replace(/[\u2018\u2019\u201A\u201B\u02BC\uFF07]/g, "'");
  const surgeries = [];

  // Light 1: Contractions ('s / n't)
  const contractionHits = [];
  for (const [shortForm, fullForm] of Object.entries(CONTRACTIONS_MAP)) {
    const escaped = shortForm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'gi');
    const matches = src.match(re);
    if (matches && matches.length) {
      contractionHits.push(shortForm);
      const capForm = /^[A-Z]/.test(matches[0])
        ? (fullForm.charAt(0).toUpperCase() + fullForm.slice(1))
        : fullForm;
      const curlyRe = new RegExp(`\\b${escaped.replace(/'/g, "['\\u2018\\u2019\\u201A\\u201B\\u02BC\\uFF07]")}\\b`, 'gi');
      surgeries.push({
        kind: 'contraction',
        label: 'Academic Register (No Contractions)',
        original: matches[0],
        fixed: capForm,
        apply: (draft) => String(draft || '').replace(curlyRe, (m) => (/^[A-Z]/.test(m) ? (fullForm.charAt(0).toUpperCase() + fullForm.slice(1)) : fullForm)),
      });
    }
  }

  // Light 2: Comma splice before "however" / "therefore" (", however," -> "; however,")
  const howeverSpliceRe = /,\s*(however|therefore|moreover|consequently)\s*,/gi;
  const howeverHits = src.match(howeverSpliceRe) || [];
  if (howeverHits.length) {
    surgeries.push({
      kind: 'semicolon_however',
      label: 'Semicolon Before Conjunctive Adverb',
      original: howeverHits[0],
      fixed: howeverHits[0].replace(/^,/, ';'),
      apply: (draft) => String(draft || '').replace(howeverSpliceRe, (m) => m.replace(/^,/, ';')),
    });
  }

  // Light 3: Personal slips + recent/resent confusable check
  const personalHits = [];
  for (const rule of PERSONAL_SLIP_RULES) {
    const re = new RegExp(rule.re.source, rule.re.flags);
    const match = src.match(re);
    if (match && match.length) {
      personalHits.push(match[0]);
      const cleanFix = rule.fix.replace(/\s*\(.*?\)\s*/g, '').trim();
      surgeries.push({
        kind: rule.category || 'personal_slip',
        label: `Personal Slip (${rule.category || 'fix'})`,
        original: match[0],
        fixed: rule.fix,
        apply: (draft) => String(draft || '').replace(re, cleanFix || rule.fix),
      });
    }
  }
  const resentTrapRe = /\bin\s+resent\s+(?:years|months|days|times|weeks)\b/gi;
  const resentMatch = src.match(resentTrapRe);
  if (resentMatch && resentMatch.length) {
    personalHits.push(resentMatch[0]);
    surgeries.push({
      kind: 'synform',
      label: 'recent vs. resent',
      original: resentMatch[0],
      fixed: resentMatch[0].replace(/resent/i, 'recent'),
      apply: (draft) => String(draft || '').replace(resentTrapRe, (m) => m.replace(/resent/i, 'recent')),
    });
  }

  return {
    lights: [
      { id: 'contractions', label: "No 's / n't", ok: contractionHits.length === 0, count: contractionHits.length },
      { id: 'semicolon', label: '; before however', ok: howeverHits.length === 0, count: howeverHits.length },
      { id: 'slips', label: 'recent/resent & slips', ok: personalHits.length === 0, count: personalHits.length },
    ],
    surgeries,
    allGreen: surgeries.length === 0,
  };
}

/**
 * Create a compact Stream A Memory Hook + Stream B Half-Word Recall widget for the Vocab feedback card.
 */
export function createVocabStreamABWidget(task = {}, options = {}) {
  if (typeof document === 'undefined') return null;
  const { isWrong = false, cleanExample = '', onPauseAutoAdvance = null } = options || {};
  const hook = buildStreamAMemoryHook(task);
  const ctest = buildStreamBCTestDrill(task.target, cleanExample || task.archivedExample || '');
  if (!hook && !ctest) return null;

  const wrap = document.createElement('div');
  wrap.className = 'stream-ab-card';

  if (hook && (isWrong || task.memoryHook || task.mnemonic || task.streamAHook)) {
    const hookRow = document.createElement('div');
    hookRow.className = 'stream-ab-hook-row';
    const badge = document.createElement('span');
    badge.className = 'stream-ab-badge';
    badge.textContent = `Stream A · ${hook.tactic}`;
    const txt = document.createElement('span');
    txt.className = 'stream-ab-hook-text';
    txt.textContent = hook.text;
    hookRow.append(badge, txt);
    wrap.append(hookRow);
  }

  if (ctest) {
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn ghost small-btn stream-ab-ctest-toggle';
    toggleBtn.textContent = '⚡ Half-Word Recall (Stream B)';

    const drillBox = document.createElement('div');
    drillBox.className = 'stream-ab-ctest-box';
    drillBox.hidden = true;

    const promptEl = document.createElement('div');
    promptEl.className = 'stream-ab-ctest-prompt';
    promptEl.textContent = ctest.sentencePrompt;

    const inputRow = document.createElement('div');
    inputRow.className = 'stream-ab-ctest-row';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'stream-ab-ctest-input';
    inp.placeholder = `Type "${ctest.prefix}..." or full word`;
    inp.autocomplete = 'off';
    inp.autocapitalize = 'none';
    inp.spellcheck = false;

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn secondary small-btn';
    checkBtn.textContent = 'Check';

    const statusEl = document.createElement('div');
    statusEl.className = 'tiny stream-ab-ctest-status';

    const runCheck = () => {
      if (!inp.value.trim()) return;
      const ok = ctest.check(inp.value);
      statusEl.textContent = ok
        ? `✓ Exact recall: ${ctest.word}`
        : `✗ Target: ${ctest.word} — try once more!`;
      statusEl.className = `tiny stream-ab-ctest-status ${ok ? 'is-ok' : 'is-miss'}`;
    };

    checkBtn.addEventListener('click', runCheck);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runCheck();
      }
    });

    inputRow.append(inp, checkBtn);
    drillBox.append(promptEl, inputRow, statusEl);

    toggleBtn.addEventListener('click', () => {
      if (typeof onPauseAutoAdvance === 'function') onPauseAutoAdvance();
      drillBox.hidden = !drillBox.hidden;
      if (!drillBox.hidden) setTimeout(() => inp.focus(), 30);
    });

    wrap.append(toggleBtn, drillBox);
  }

  return wrap.childNodes.length ? wrap : null;
}

/**
 * Attach live Stream A/B 3-Red-Light strip + Side-by-Side Surgery card above/below a writing textarea.
 */
export function attachStreamABWritingSurgery(inputEl, hostEl, { onApply = null } = {}) {
  if (typeof document === 'undefined' || !inputEl || !hostEl) return null;
  const panel = document.createElement('div');
  panel.className = 'stream-ab-writing-panel';

  const lightsBar = document.createElement('div');
  lightsBar.className = 'stream-ab-redlights';

  const surgeryList = document.createElement('div');
  surgeryList.className = 'stream-ab-surgery-list';

  panel.append(lightsBar, surgeryList);
  hostEl.append(panel);

  const refresh = () => {
    const res = analyzeThreeRedLights(inputEl.value);
    lightsBar.replaceChildren();
    for (const light of res.lights) {
      const chip = document.createElement('span');
      chip.className = `stream-ab-light ${light.ok ? 'is-green' : 'is-amber'}`;
      chip.textContent = `${light.ok ? '✓' : '⚠'} ${light.label}`;
      lightsBar.append(chip);
    }

    surgeryList.replaceChildren();
    if (!res.surgeries.length) {
      surgeryList.hidden = true;
      return;
    }
    surgeryList.hidden = false;
    res.surgeries.slice(0, 3).forEach((s) => {
      const row = document.createElement('div');
      row.className = 'stream-ab-surgery-row';
      const orig = document.createElement('span');
      orig.className = 'stream-ab-orig';
      orig.textContent = `① ${s.original}`;
      const arrow = document.createElement('span');
      arrow.className = 'stream-ab-arrow';
      arrow.textContent = '→';
      const fix = document.createElement('span');
      fix.className = 'stream-ab-fix';
      fix.textContent = `❶ ${s.fixed}`;
      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn ghost small-btn';
      applyBtn.textContent = 'Apply';
      applyBtn.addEventListener('click', () => {
        const nextVal = s.apply(inputEl.value);
        inputEl.value = nextVal;
        if (typeof onApply === 'function') onApply(nextVal);
        refresh();
      });
      row.append(orig, arrow, fix, applyBtn);
      surgeryList.append(row);
    });
  };

  inputEl.addEventListener('input', refresh);
  refresh();
  return { panel, refresh };
}
