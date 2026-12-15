// v20.8.55 Reading Studio 2.1: Instant English-English Dictionary + Local Cache + Longman/Cambridge Direct Links + Editorial Typography: Editorial Typography, Instant Offline Word Popover, Inline Saved-Word Gloss, & Live Progress Resume

export const READING_THEMES = [
  { id: 'white', label: '☀️ Daylight' },
  { id: 'sepia', label: '📜 Sepia' },
  { id: 'night', label: '🌙 Night' }
];

export const READING_FONT_FAMILIES = [
  { id: 'serif', label: 'Book Serif' },
  { id: 'sans', label: 'Modern Sans' }
];

export const READING_FONT_SIZES = [
  { id: 'sm', label: 'S' },
  { id: 'md', label: 'M' },
  { id: 'lg', label: 'L' },
  { id: 'xl', label: 'XL' }
];

export function normalizeReadingPrefs(settings = {}) {
  const s = settings && typeof settings === 'object' ? settings : {};
  const validThemes = new Set(READING_THEMES.map(t => t.id));
  const validFonts = new Set(READING_FONT_FAMILIES.map(f => f.id));
  const validSizes = new Set(READING_FONT_SIZES.map(sz => sz.id));
  return {
    theme: validThemes.has(s.readingTheme) ? s.readingTheme : 'white',
    fontFamily: validFonts.has(s.readingFontFamily) ? s.readingFontFamily : 'serif',
    fontSize: validSizes.has(s.readingFontSize) ? s.readingFontSize : 'md',
    inlineGloss: Boolean(s.readingInlineGloss),
    tapLookup: s.readingTapLookup !== false
  };
}

export function computeReadingProgressStats({ scrollPct = 0, wordCount = 0, wpm = 160 } = {}) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(scrollPct) || 0)));
  const totalWords = Math.max(0, Math.round(Number(wordCount) || 0));
  const safeWpm = Math.max(80, Math.min(400, Number(wpm) || 160));
  const wordsRead = Math.round((totalWords * pct) / 100);
  const wordsRemaining = Math.max(0, totalWords - wordsRead);
  const minutesRemaining = wordsRemaining <= 0 ? 0 : Math.max(1, Math.ceil(wordsRemaining / safeWpm));
  const label = pct >= 98
    ? '100% · Finished'
    : totalWords > 0
      ? `${pct}% · ~${minutesRemaining} min left`
      : `${pct}%`;
  return { pct, wordsRead, wordsRemaining, minutesRemaining, label };
}

export function recordReadingScrollProgress(progressMap, readingId, pct) {
  const base = progressMap && typeof progressMap === 'object' ? { ...progressMap } : {};
  const id = String(readingId || '').trim();
  if (!id) return base;
  const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
  base[id] = clamped;
  return base;
}

export function getResumeReadingPrompt(progressMap, readingId) {
  if (!progressMap || typeof progressMap !== 'object') return null;
  const id = String(readingId || '').trim();
  if (!id) return null;
  const pct = Math.round(Number(progressMap[id]) || 0);
  if (pct < 8 || pct > 92) return null;
  return { pct, label: `📍 Resume where you left off (${pct}%)` };
}

export function buildEditorialByline({ wordCount = 0, estimatedMinutes = 1, observedWpm = 0, matchedCount = 0 } = {}) {
  const parts = [];
  if (wordCount > 0) parts.push(`${wordCount} words`);
  if (estimatedMinutes > 0) parts.push(`~${estimatedMinutes} min`);
  if (observedWpm > 0) parts.push(`Pace ${observedWpm} WPM`);
  if (matchedCount > 0) parts.push(`${matchedCount} target words`);
  return parts.join(' · ');
}

function cleanEnglishGloss(raw) {
  const txt = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!txt) return '';
  // Prefer English-only micro-gloss (strip any leading Chinese-only lines)
  if (/^[\u4e00-\u9fff\s，。；：、（）]+$/.test(txt)) return '';
  return txt.length > 110 ? txt.slice(0, 107).trim() + '…' : txt;
}

export function compactInlineGloss(raw, maxLen = 34) {
  const cleaned = cleanEnglishGloss(raw);
  if (!cleaned) return '';
  const firstClause = cleaned.split(/[;；.|]/)[0].trim();
  if (!firstClause) return '';
  return firstClause.length > maxLen ? firstClause.slice(0, maxLen - 1).trim() + '…' : firstClause;
}

export function resolveInlineWordGloss(word, { marks = [], items = [], originalWordArchive = [], vocabularyPractice = [] } = {}) {
  const cleanWord = String(word || '').replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '').trim();
  const norm = cleanWord.toLowerCase();
  if (!norm) return { word: '', ipa: '', gloss: '', example: '', isMarked: false, markId: null };

  const matchedMark = (marks || []).find(m => String(m?.normalizedWord || m?.wordText || '').trim().toLowerCase() === norm) || null;
  let ipa = '';
  let gloss = '';
  let example = '';

  if (matchedMark?.savedGloss) {
    const sg = matchedMark.savedGloss;
    gloss = cleanEnglishGloss(typeof sg === 'string' ? sg : (sg.en || sg.definition || sg.gloss || ''));
    if (sg && typeof sg === 'object' && sg.ipa) ipa = String(sg.ipa).trim();
  }

  const vp = (vocabularyPractice || []).find(t => String(t?.target || '').trim().toLowerCase() === norm);
  if (vp) {
    if (!ipa) ipa = String(vp.ipa || vp.phonetic || vp.usIpa || '').trim();
    if (!gloss) gloss = cleanEnglishGloss(vp.targetSense || vp.definition || vp.meaning || '');
    if (!example) example = String(vp.archivedExample || vp.example || '').trim();
  }

  const arch = (originalWordArchive || []).find(a => String(a?.word || a?.target || '').trim().toLowerCase() === norm);
  if (arch) {
    if (!ipa) ipa = String(arch.ipa || arch.phonetic || '').trim();
    if (!gloss) gloss = cleanEnglishGloss(arch.definition || arch.target_sense || arch.meaning_en || arch.englishDefinition || '');
    if (!example) example = String(arch.example_en || arch.example || '').trim();
  }

  const it = (items || []).find(x => String(x?.target || x?.word || '').trim().toLowerCase() === norm);
  if (it) {
    if (!ipa) ipa = String(it.ipa || it.phonetic || '').trim();
    if (!gloss) gloss = cleanEnglishGloss(it.englishDefinition || it.definition || it.meaning || '');
    if (!example) example = String(it.example || '').trim();
  }

  return {
    word: cleanWord,
    ipa,
    gloss,
    example,
    isMarked: Boolean(matchedMark),
    markId: matchedMark?.id || null
  };
}
export const EN_DICT_CACHE_KEY = 'yd_en_dict_cache_v2';
export const EN_DICT_CACHE_MAX = 250;

export function buildLearnerDictionaryLinks(word) {
  const cleanWord = String(word || '').replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '').trim();
  const slug = cleanWord.toLowerCase().replace(/\s+/g, '-');
  if (!slug) return { word: '', slug: '', longman: '', cambridge: '' };
  return {
    word: cleanWord,
    slug,
    longman: `https://www.ldoceonline.com/dictionary/${encodeURIComponent(slug)}`,
    cambridge: `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(slug)}`
  };
}

export function buildWordLookupCandidates(word) {
  const cleanWord = String(word || '').replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '').trim().toLowerCase();
  if (!cleanWord) return [];
  const out = [];
  const push = (w) => {
    const t = String(w || '').trim().toLowerCase();
    if (t && t.length >= 2 && !out.includes(t)) out.push(t);
  };
  push(cleanWord);
  if (cleanWord.length > 4 && cleanWord.endsWith('ies')) {
    push(cleanWord.slice(0, -3) + 'y');
  }
  if (cleanWord.length > 4 && cleanWord.endsWith('ied')) {
    push(cleanWord.slice(0, -3) + 'y');
  }
  if (cleanWord.length > 5 && cleanWord.endsWith('ing')) {
    const stem = cleanWord.slice(0, -3);
    push(stem);
    push(stem + 'e');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }
  if (cleanWord.length > 4 && cleanWord.endsWith('ed')) {
    const stem = cleanWord.slice(0, -2);
    push(stem);
    push(stem + 'e');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }
  if (cleanWord.length > 4 && cleanWord.endsWith('es')) {
    push(cleanWord.slice(0, -2));
    push(cleanWord.slice(0, -1));
  } else if (cleanWord.length > 3 && cleanWord.endsWith('s') && !cleanWord.endsWith('ss')) {
    push(cleanWord.slice(0, -1));
  }
  return out.slice(0, 4);
}

function compactPosLabel(pos) {
  const p = String(pos || '').trim().toLowerCase();
  const map = {
    noun: 'n.',
    verb: 'v.',
    adjective: 'adj.',
    adverb: 'adv.',
    preposition: 'prep.',
    conjunction: 'conj.',
    pronoun: 'pron.',
    interjection: 'interj.'
  };
  return map[p] || (p ? `${p}.` : '');
}

function scoreLearnerDefinition(rawDef, headword, pos, hasExample) {
  const def = String(rawDef || '').trim();
  const lower = def.toLowerCase();
  const cleanHead = String(headword || '').replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '').toLowerCase();
  const tokens = lower.match(/[a-z]+/g) || [];
  let score = 50;

  // 1. Heavy penalty for circular / self-referential definitions (e.g. "inner" -> "An inner part.")
  if (cleanHead.length >= 3) {
    const stem = cleanHead.length >= 5 ? cleanHead.slice(0, cleanHead.length - 1) : cleanHead;
    const isCircular = tokens.some(t => t === cleanHead || (stem.length >= 4 && t.startsWith(stem) && Math.abs(t.length - cleanHead.length) <= 3));
    if (isCircular) score -= 120;
  }

  // 2. Penalize obscure, archaic, regional, or meta-grammatical definitions
  if (/\((archaic|obsolete|slang|dialect|heraldry|taxonomy|zoology|botany|dated|rare|uk|australia|new zealand|scottish|nautical|law|medicine|anatomy|chemistry|mathematics)\b/i.test(def)) {
    score -= 65;
  }
  if (/^(alternative (spelling|form) of|plural of|past tense of|present participle of|simple past|third-person singular|clipping of|abbreviation of|a duvet\b)/i.test(lower)) {
    score -= 70;
  }
  if (/\b(duvet|pertaining to|characterized by|of or relating to|denoting|heraldic|archaic|obsolete)\b/i.test(lower)) {
    score -= 40;
  }

  // 3. Reward clear, plain-English learner definitions & penalize ultra-short stubs or C2 jargon walls
  if (def.length < 20) score -= 35;
  else if (def.length >= 26 && def.length <= 125) score += 20;

  if (tokens.length >= 4) {
    const avgLen = tokens.reduce((sum, w) => sum + w.length, 0) / tokens.length;
    const hardWords = tokens.filter(w => w.length >= 11).length;
    if (avgLen <= 5.6) score += 12;
    else if (avgLen >= 7.2) score -= 14;
    if (hardWords >= 3) score -= hardWords * 8;
  }

  if (hasExample) score += 30;
  if (['adj.', 'v.', 'adv.'].includes(pos)) score += 6;
  return score;
}

export function parseFreeDictionaryResponse(payload, fallbackWord = '') {
  if (!Array.isArray(payload) || !payload.length) return null;
  let headword = String(fallbackWord || '').trim();
  let ipa = '';
  const candidates = [];
  const seenDefs = new Set();

  for (const entry of payload) {
    if (!entry || typeof entry !== 'object') continue;
    if (!headword && entry.word) headword = String(entry.word).trim();
    if (!ipa) {
      const direct = String(entry.phonetic || '').trim();
      if (direct) ipa = direct;
      else if (Array.isArray(entry.phonetics)) {
        const hit = entry.phonetics.find(ph => ph && String(ph.text || '').trim());
        if (hit) ipa = String(hit.text).trim();
      }
    }
    const meanings = Array.isArray(entry.meanings) ? entry.meanings : [];
    for (const m of meanings) {
      const pos = compactPosLabel(m?.partOfSpeech);
      const defs = Array.isArray(m?.definitions) ? m.definitions : [];
      for (const d of defs) {
        const rawDef = String(d?.definition || '').replace(/\s+/g, ' ').trim();
        if (!rawDef) continue;
        const normDef = rawDef.toLowerCase();
        if (seenDefs.has(normDef)) continue;
        seenDefs.add(normDef);
        const defText = rawDef.length > 155 ? rawDef.slice(0, 152).trim() + '…' : rawDef;
        const rawEx = String(d?.example || '').replace(/\s+/g, ' ').trim();
        const exText = rawEx ? (rawEx.length > 140 ? rawEx.slice(0, 137).trim() + '…' : rawEx) : '';
        const score = scoreLearnerDefinition(rawDef, headword || fallbackWord, pos, Boolean(exText));
        candidates.push({ pos, definition: defText, example: exText, score, order: candidates.length });
      }
    }
  }

  if (!candidates.length) return null;
  candidates.sort((a, b) => (b.score - a.score) || (a.order - b.order));
  const senses = [candidates[0]];
  // Prefer a second sense with a different POS if its quality is close; otherwise take the runner-up
  const diffPos = candidates.slice(1).find(c => c.pos && c.pos !== senses[0].pos && c.score >= candidates[1].score - 18);
  const second = diffPos || candidates[1];
  if (second) senses.push(second);

  return {
    word: headword || String(fallbackWord || '').trim(),
    ipa,
    senses: senses.map(({ pos, definition, example }) => ({ pos, definition, example })),
    source: 'en-dict'
  };
}

function resolveDictStorage(storage) {
  if (storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function') return storage;
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch {}
  return null;
}

export function readCachedEnglishDictionary(word, storage = null) {
  const norm = String(word || '').replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '').trim().toLowerCase();
  if (!norm) return null;
  const st = resolveDictStorage(storage);
  if (!st) return null;
  try {
    const raw = st.getItem(EN_DICT_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    const hit = map && typeof map === 'object' ? map[norm] : null;
    if (!hit || !Array.isArray(hit.senses) || !hit.senses.length) return null;
    return { ...hit, fromCache: true };
  } catch {
    return null;
  }
}

export function writeCachedEnglishDictionary(word, entry, storage = null) {
  const norm = String(word || '').replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '').trim().toLowerCase();
  if (!norm || !entry || !Array.isArray(entry.senses) || !entry.senses.length) return false;
  const st = resolveDictStorage(storage);
  if (!st) return false;
  try {
    let map = {};
    try {
      const raw = st.getItem(EN_DICT_CACHE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      if (parsed && typeof parsed === 'object') map = parsed;
    } catch { map = {}; }
    const cleanEntry = {
      word: String(entry.word || norm),
      matchedLemma: String(entry.matchedLemma || entry.word || norm),
      ipa: String(entry.ipa || ''),
      senses: entry.senses.slice(0, 2).map(s => ({
        pos: String(s.pos || ''),
        definition: String(s.definition || ''),
        example: String(s.example || '')
      })),
      source: 'en-dict',
      ts: Date.now()
    };
    map[norm] = cleanEntry;
    const lemmaKey = String(cleanEntry.matchedLemma || '').trim().toLowerCase();
    if (lemmaKey && lemmaKey !== norm) map[lemmaKey] = cleanEntry;
    const keys = Object.keys(map);
    if (keys.length > EN_DICT_CACHE_MAX) {
      keys.sort((a, b) => (Number(map[a]?.ts) || 0) - (Number(map[b]?.ts) || 0));
      const dropCount = keys.length - EN_DICT_CACHE_MAX;
      for (let i = 0; i < dropCount; i++) delete map[keys[i]];
    }
    st.setItem(EN_DICT_CACHE_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

export async function fetchEnglishDictionaryEntry(word, { fetchImpl = undefined, storage = null, timeoutMs = 4500 } = {}) {
  const cleanWord = String(word || '').replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, '').trim();
  const norm = cleanWord.toLowerCase();
  if (!norm) return null;

  const cached = readCachedEnglishDictionary(norm, storage);
  if (cached) return cached;

  const fetcher = typeof fetchImpl === 'function'
    ? fetchImpl
    : (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function' ? globalThis.fetch.bind(globalThis) : null);
  if (!fetcher) return null;

  const candidates = buildWordLookupCandidates(norm);
  for (const cand of candidates) {
    let timer = null;
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      if (controller && timeoutMs > 0) timer = setTimeout(() => { try { controller.abort(); } catch {} }, timeoutMs);
      const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cand)}`;
      const res = await fetcher(url, controller ? { signal: controller.signal } : undefined);
      if (timer) { clearTimeout(timer); timer = null; }
      if (!res || !res.ok) continue;
      const json = await res.json();
      const parsed = parseFreeDictionaryResponse(json, cleanWord);
      if (parsed && parsed.senses.length) {
        const result = { ...parsed, matchedLemma: cand, fromCache: false };
        writeCachedEnglishDictionary(norm, result, storage);
        return result;
      }
    } catch {
      if (timer) { clearTimeout(timer); timer = null; }
    }
  }
  return null;
}
