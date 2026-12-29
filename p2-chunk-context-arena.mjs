/**
 * p2-chunk-context-arena.mjs — YanDao v22.10.0
 * Stage 3 Mobile-Native A+B Hybrid:
 *   Mode A (`chunk_builder`): Tap-to-assemble sentence chunks (zero typing) + TTS + Surgery feedback
 *   Mode B (`micro_context`): 2–3 sentence high-density micro-passage cloze (1–3 tap blanks) + TTS
 * Replaces long-form on-phone reading (which moves to printable A4 paper handouts with circle / underline markup).
 */

function cleanText(v) {
  return String(v ?? '').replace(/\s+/g, ' ').trim();
}

function normCompare(v) {
  return cleanText(v)
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[.,!?;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Deterministic hash for repeatable non-trivial shuffling on mobile re-renders.
 */
function simpleSeedHash(str) {
  let h = 2166136261;
  const s = String(str || 'yandao');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministically shuffle chunks so the initial bank is never already in exact target order
 * (when chunks.length >= 2).
 */
export function deterministicShuffleChunks(chunks, seed = '') {
  const list = (Array.isArray(chunks) ? chunks : []).map((text, idx) => ({
    id: `c${idx}`,
    origIndex: idx,
    text: cleanText(text),
  })).filter(c => c.text);

  if (list.length <= 1) return list;

  const out = [...list];
  let state = simpleSeedHash(`${seed}|${list.map(x => x.text).join('|')}`) || 1337;
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }

  // Guarantee at least one swap if shuffle landed on original order
  const sameOrder = out.every((item, idx) => item.origIndex === idx);
  if (sameOrder && out.length >= 2) {
    const tmp = out[0];
    out[0] = out[1];
    out[1] = tmp;
  }
  return out;
}

/**
 * Normalize a single Stage 3 A+B task from pack JSON into canonical camelCase runtime shape.
 */
export function normalizeChunkContextTask(raw, index = 0, { packId = null } = {}) {
  if (!raw || typeof raw !== 'object') return null;
  const rawMode = cleanText(raw.mode || raw.task_mode || raw.type || '').toLowerCase();
  const mode = (rawMode === 'micro_context' || rawMode === 'micro-context' || rawMode === 'context_sniper' || rawMode === 'cloze')
    ? 'micro_context'
    : (rawMode === 'chunk_builder' || rawMode === 'chunk-builder' || rawMode === 'chunks' || Array.isArray(raw.chunks))
      ? 'chunk_builder'
      : '';

  if (!mode) return null;

  const id = cleanText(raw.id || `cc-${index + 1}`);
  const knowledgeTrack = cleanText(raw.knowledge_track || raw.knowledgeTrack || (mode === 'chunk_builder' ? 'grammar' : 'collocation')).toLowerCase();
  const atomicCode = cleanText(raw.atomic_code || raw.atomicCode || '');
  const sourceTag = cleanText(raw.source_tag || raw.sourceTag || raw.scene_label || raw.sceneLabel || '');
  const fixCue = cleanText(raw.fix_cue || raw.fixCue || '');

  const rawSbs = raw.side_by_side_surgery || raw.sideBySideSurgery || null;
  const sideBySideSurgery = (rawSbs && typeof rawSbs === 'object' && (cleanText(rawSbs.original) || cleanText(rawSbs.upgraded)))
    ? {
        original: cleanText(rawSbs.original),
        upgraded: cleanText(rawSbs.upgraded),
        anchor: cleanText(rawSbs.anchor || fixCue),
      }
    : null;

  if (mode === 'chunk_builder') {
    const chunks = (Array.isArray(raw.chunks) ? raw.chunks : []).map(cleanText).filter(Boolean);
    const targetSentence = cleanText(raw.target_sentence || raw.targetSentence || chunks.join(' '));
    if (chunks.length < 2 || !targetSentence) return null;
    const promptEn = cleanText(raw.prompt_en || raw.promptEn || raw.prompt || 'Tap the chunks in order to assemble the natural English sentence.');
    return {
      id,
      packId,
      mode: 'chunk_builder',
      knowledgeTrack,
      atomicCode,
      sourceTag: sourceTag || 'Chunk Builder',
      promptEn,
      chunks,
      targetSentence,
      audioText: targetSentence,
      fixCue,
      sideBySideSurgery,
    };
  }

  // Mode B: micro_context
  const passageEn = cleanText(raw.passage_en || raw.passageEn || raw.passage || '');
  const rawBlanks = Array.isArray(raw.blanks) ? raw.blanks : [];
  const blanks = rawBlanks.map((b, bi) => {
    if (!b || typeof b !== 'object') return null;
    const bid = cleanText(b.id || `b${bi + 1}`);
    const answer = cleanText(b.answer || b.correct || '');
    const options = (Array.isArray(b.options) ? b.options : []).map(cleanText).filter(Boolean);
    if (!answer || options.length < 2) return null;
    return {
      id: bid,
      index: bi,
      answer,
      options,
      atomicCode: cleanText(b.atomic_code || b.atomicCode || atomicCode),
      fixCue: cleanText(b.fix_cue || b.fixCue || ''),
    };
  }).filter(Boolean);

  if (!passageEn || !blanks.length) return null;

  const fullTextEn = cleanText(
    raw.full_text_en || raw.fullTextEn ||
    blanks.reduce((acc, b, idx) => {
      const escId = String(b.id || `b${idx + 1}`).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const curlyId = new RegExp(`\\{\\{\\s*${escId}\\s*\\}\\}`, 'gi');
      if (curlyId.test(acc)) return acc.replace(curlyId, b.answer);
      const curlyNum = new RegExp(`\\{\\{\\s*b?${idx + 1}\\s*\\}\\}`, 'gi');
      if (curlyNum.test(acc)) return acc.replace(curlyNum, b.answer);
      const numbered = new RegExp(`___${idx + 1}___`, 'g');
      if (numbered.test(acc)) return acc.replace(numbered, b.answer);
      return acc.replace(/___+/, b.answer);
    }, passageEn)
  );

  return {
    id,
    packId,
    mode: 'micro_context',
    knowledgeTrack,
    atomicCode,
    sourceTag: sourceTag || 'Micro-Context Sniper',
    sceneLabel: cleanText(raw.scene_label || raw.sceneLabel || sourceTag || 'Micro-Context'),
    passageEn,
    blanks,
    fullTextEn,
    audioText: fullTextEn,
    fixCue,
    sideBySideSurgery,
  };
}

/**
 * Grade a Mode A (`chunk_builder`) tap-to-assemble attempt.
 */
export function gradeChunkBuilderAttempt(task, selectedChunks = []) {
  const chosen = (Array.isArray(selectedChunks) ? selectedChunks : []).map(c =>
    typeof c === 'string' ? cleanText(c) : cleanText(c?.text || '')
  ).filter(Boolean);
  const assembled = cleanText(chosen.join(' '));
  const target = cleanText(task?.targetSentence || (task?.chunks || []).join(' '));
  const isCorrect = normCompare(assembled) === normCompare(target);

  let firstDiffIndex = -1;
  const expectedChunks = Array.isArray(task?.chunks) ? task.chunks : [];
  for (let i = 0; i < Math.max(expectedChunks.length, chosen.length); i++) {
    if (normCompare(chosen[i] || '') !== normCompare(expectedChunks[i] || '')) {
      firstDiffIndex = i;
      break;
    }
  }

  return {
    mode: 'chunk_builder',
    isCorrect,
    status: isCorrect ? 'correct' : 'incorrect',
    assembled,
    target,
    firstDiffIndex,
    missedCodes: (!isCorrect && task?.atomicCode) ? [task.atomicCode] : [],
  };
}

/**
 * Grade a Mode B (`micro_context`) multi-blank tap attempt.
 */
export function gradeMicroContextAttempt(task, selectionsByBlankId = {}) {
  const blanks = Array.isArray(task?.blanks) ? task.blanks : [];
  const map = (selectionsByBlankId && typeof selectionsByBlankId === 'object') ? selectionsByBlankId : {};
  const blankResults = [];
  const missedCodes = [];

  for (const b of blanks) {
    const selected = cleanText(map[b.id] || '');
    const ok = Boolean(selected) && normCompare(selected) === normCompare(b.answer);
    blankResults.push({
      blankId: b.id,
      selected,
      answer: b.answer,
      isCorrect: ok,
      atomicCode: b.atomicCode || task?.atomicCode || '',
      fixCue: b.fixCue || '',
    });
    if (!ok) {
      const code = b.atomicCode || task?.atomicCode || '';
      if (code && !missedCodes.includes(code)) missedCodes.push(code);
    }
  }

  const totalBlanks = blanks.length;
  const correctBlanks = blankResults.filter(r => r.isCorrect).length;
  const isCorrect = totalBlanks > 0 && correctBlanks === totalBlanks;
  const status = isCorrect ? 'correct' : (correctBlanks > 0 ? 'partial' : 'incorrect');

  return {
    mode: 'micro_context',
    isCorrect,
    status,
    totalBlanks,
    correctBlanks,
    blankResults,
    missedCodes,
  };
}

/**
 * Summarize all Stage 3 A+B attempts for Battle Report & Central Handover.
 */
export function summarizeChunkContextAttempts(attempts = []) {
  const list = Array.isArray(attempts) ? attempts.filter(Boolean) : [];
  let chunkBuilderTotal = 0;
  let chunkBuilderCorrect = 0;
  let microContextTotal = 0;
  let microContextCorrect = 0;
  const missedSet = new Set();

  for (const a of list) {
    const m = cleanText(a.mode || '').toLowerCase();
    const ok = Boolean(a.isCorrect ?? a.correct);
    if (m === 'chunk_builder') {
      chunkBuilderTotal++;
      if (ok) chunkBuilderCorrect++;
    } else if (m === 'micro_context') {
      microContextTotal++;
      if (ok) microContextCorrect++;
    }
    if (!ok) {
      const codes = Array.isArray(a.missedCodes) ? a.missedCodes : (a.atomicCode ? [a.atomicCode] : []);
      for (const c of codes) {
        const cleanC = cleanText(c);
        if (cleanC) missedSet.add(cleanC);
      }
    }
  }

  const total = list.length;
  const correct = chunkBuilderCorrect + microContextCorrect;
  const incorrect = Math.max(0, total - correct);
  const accuracyPct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    total,
    correct,
    incorrect,
    accuracy_pct: accuracyPct,
    chunk_builder_total: chunkBuilderTotal,
    chunk_builder_correct: chunkBuilderCorrect,
    micro_context_total: microContextTotal,
    micro_context_correct: microContextCorrect,
    missed_atomic_codes: [...missedSet],
  };
}

/**
 * Tokenize a Mode B micro-context passage supporting {{b1}}, {{1}}, ___1___, and ___ placeholders.
 */
export function tokenizeMicroContextPassage(passageEn = '', blanks = []) {
  const raw = String(passageEn || '');
  const list = Array.isArray(blanks) ? blanks : [];
  const parts = raw.split(/(\{\{\s*[^}]+\s*\}\}|___\d+___|___+)/g);
  const out = [];
  let cursor = 0;
  for (const tok of parts) {
    if (!tok) continue;
    const curly = /^\{\{\s*([^}]+?)\s*\}\}$/.exec(tok);
    const under = /^___(\d*)___$|^___+$/.exec(tok);
    if (curly || under) {
      let matched = null;
      if (curly) {
        const key = curly[1].trim().toLowerCase();
        matched = list.find(b => String(b.id || '').toLowerCase() === key)
          || list.find((b, idx) => `b${idx + 1}` === key || String(idx + 1) === key);
      } else if (under && under[1]) {
        const n = Number(under[1]) - 1;
        if (n >= 0 && n < list.length) matched = list[n];
      }
      const blank = matched || list[cursor] || list[0] || null;
      const blankNum = blank ? (Number.isInteger(blank.index) ? blank.index + 1 : cursor + 1) : (cursor + 1);
      cursor += 1;
      out.push({ type: 'blank', raw: tok, blank, blankNum });
    } else {
      out.push({ type: 'text', text: tok });
    }
  }
  return out;
}
