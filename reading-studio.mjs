// v20.8.54 Reading Studio 2.0: Editorial Typography, Instant Offline Word Popover, Inline Saved-Word Gloss, & Live Progress Resume

export const READING_THEMES = [
  { id: 'white', label: '☀️ 晨白' },
  { id: 'sepia', label: '📜 米纸' },
  { id: 'night', label: '🌙 墨夜' }
];

export const READING_FONT_FAMILIES = [
  { id: 'serif', label: '衬线纸书' },
  { id: 'sans', label: '现代无衬线' }
];

export const READING_FONT_SIZES = [
  { id: 'sm', label: '小' },
  { id: 'md', label: '中' },
  { id: 'lg', label: '大' },
  { id: 'xl', label: '特大' }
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
    ? '100% · 已读完'
    : totalWords > 0
      ? `${pct}% · 剩约 ${minutesRemaining} 分钟`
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
  return { pct, label: `📍 续读上次位置 (${pct}%)` };
}

export function buildEditorialByline({ wordCount = 0, estimatedMinutes = 1, observedWpm = 0, matchedCount = 0 } = {}) {
  const parts = [];
  if (wordCount > 0) parts.push(`${wordCount} 词`);
  if (estimatedMinutes > 0) parts.push(`约 ${estimatedMinutes} 分钟`);
  if (observedWpm > 0) parts.push(`配速 ${observedWpm} WPM`);
  if (matchedCount > 0) parts.push(`含今日核心词 ${matchedCount} 处`);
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
