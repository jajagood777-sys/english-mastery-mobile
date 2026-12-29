// p2-flexible-spotlight.mjs — YanDao v22.12.0 One-Door Unified Flow
// Normalizes on-demand flexible_modules inside daily learning packs,
// summarizes Focus Spotlight attempts for Battle Reports, and builds
// the unified Journey Audio Recap queue for built-in Pocket Radio cooldown.

const CATEGORY_LABELS = {
  phonics: 'PHONICS',
  pronunciation: 'PRONUNCIATION',
  grammar: 'GRAMMAR',
  speaking: 'SPEAKING',
  writing: 'WRITING',
  listening: 'LISTENING',
  custom: 'SPOTLIGHT'
};

function cleanStr(val) {
  return String(val ?? '').replace(/\s+/g, ' ').trim();
}

function normalizeSurgery(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (Array.isArray(raw.rows) && raw.rows.length) {
    const first = raw.rows.find(r => r && (r.original || r.upgraded));
    if (first) {
      return {
        original: cleanStr(first.original || first.before || first.wrong || ''),
        upgraded: cleanStr(first.upgraded || first.after || first.right || ''),
        fixCue: cleanStr(first.fixCue || first.fix_cue || first.cue || '')
      };
    }
  }
  const original = cleanStr(raw.original || raw.before || raw.wrong || raw.learner || '');
  const upgraded = cleanStr(raw.upgraded || raw.after || raw.right || raw.target || '');
  const fixCue = cleanStr(raw.fixCue || raw.fix_cue || raw.cue || '');
  if (!original && !upgraded) return null;
  return { original, upgraded, fixCue };
}

function normalizeExamples(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(ex => {
      if (typeof ex === 'string') {
        const text = cleanStr(ex);
        return text ? { text, note: '' } : null;
      }
      if (ex && typeof ex === 'object') {
        const text = cleanStr(ex.text || ex.sentence || ex.en || ex.example || '');
        const note = cleanStr(ex.note || ex.ipa || ex.cue || '');
        return text ? { text, note } : null;
      }
      return null;
    })
    .filter(Boolean);
}

function normalizeQuickCheck(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const prompt = cleanStr(raw.prompt || raw.question || '');
  const options = Array.isArray(raw.options)
    ? raw.options.map(o => cleanStr(typeof o === 'string' ? o : (o?.label || o?.text || ''))).filter(Boolean)
    : [];
  const answer = cleanStr(raw.answer || raw.correct || '');
  const fixCue = cleanStr(raw.fixCue || raw.fix_cue || raw.explanation || '');
  if (!prompt || options.length < 2 || !answer) return null;
  return { prompt, options, answer, fixCue };
}

export function normalizeFlexibleModules(rawList, packId = '') {
  if (!Array.isArray(rawList) || !rawList.length) return [];
  const seen = new Set();
  const out = [];
  rawList.forEach((raw, idx) => {
    if (!raw || typeof raw !== 'object') return;
    const title = cleanStr(raw.title || raw.name || raw.topic || '');
    const cueEn = cleanStr(raw.cue_en || raw.cueEn || raw.rule || raw.summary || raw.cue || '');
    const examples = normalizeExamples(raw.examples || raw.drills || raw.lines || []);
    const surgery = normalizeSurgery(raw.side_by_side_surgery || raw.sideBySideSurgery || raw.surgery || null);
    const quickCheck = normalizeQuickCheck(raw.quick_check || raw.quickCheck || null);
    if (!title && !cueEn && !examples.length && !surgery && !quickCheck) return;
    const rawCat = cleanStr(raw.category || raw.track || raw.type || 'custom').toLowerCase();
    const category = Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, rawCat) ? rawCat : 'custom';
    const baseId = cleanStr(raw.id || `${packId || 'pack'}:flex:${idx + 1}`);
    const id = seen.has(baseId) ? `${baseId}_${idx + 1}` : baseId;
    seen.add(id);
    const atomicCode = cleanStr(raw.atomic_code || raw.atomicCode || '');
    const audioText = cleanStr(
      raw.audio_text ||
      raw.audioText ||
      (surgery && surgery.upgraded) ||
      (examples[0] && examples[0].text) ||
      cueEn ||
      title
    );
    out.push({
      id,
      packId: cleanStr(raw.packId || packId || ''),
      title: title || `Focus Spotlight ${idx + 1}`,
      category,
      badgeLabel: CATEGORY_LABELS[category] || 'SPOTLIGHT',
      cueEn,
      examples,
      audioText,
      atomicCode,
      sideBySideSurgery: surgery,
      quickCheck,
      linkToCompanion: Boolean(raw.link_to_companion || raw.linkToCompanion)
    });
  });
  return out;
}

export function summarizeFlexibleSpotlightAttempts(attempts = [], modules = []) {
  const safeAttempts = Array.isArray(attempts) ? attempts.filter(Boolean) : [];
  const safeModules = Array.isArray(modules) ? modules.filter(Boolean) : [];
  const completedIds = new Set(safeAttempts.map(a => a.moduleId).filter(Boolean));
  let quickCheckTotal = 0;
  let quickCheckCorrect = 0;
  const missedAtomicCodes = [];
  const missedModules = [];
  const byCategory = {};

  for (const mod of safeModules) {
    const cat = mod.category || 'custom';
    if (!byCategory[cat]) byCategory[cat] = { total: 0, completed: 0, missed: 0 };
    byCategory[cat].total += 1;
  }

  for (const att of safeAttempts) {
    const cat = att.category || 'custom';
    if (!byCategory[cat]) byCategory[cat] = { total: 0, completed: 0, missed: 0 };
    byCategory[cat].completed += 1;
    if (att.hasQuickCheck) {
      quickCheckTotal += 1;
      if (att.quickCheckCorrect) {
        quickCheckCorrect += 1;
      } else {
        byCategory[cat].missed += 1;
        if (att.atomicCode && !missedAtomicCodes.includes(att.atomicCode)) {
          missedAtomicCodes.push(att.atomicCode);
        }
        missedModules.push({
          moduleId: att.moduleId || '',
          title: att.title || '',
          category: cat,
          atomicCode: att.atomicCode || '',
          selectedAnswer: att.selectedAnswer || '',
          expectedAnswer: att.expectedAnswer || '',
          fixCue: att.fixCue || ''
        });
      }
    }
  }

  return {
    totalModules: safeModules.length,
    completedCount: completedIds.size,
    quickCheckTotal,
    quickCheckCorrect,
    missedAtomicCodes,
    missedModules,
    byCategory
  };
}

export function buildJourneyAudioRecapQueue(state = {}) {
  const tracks = [];
  const seenText = new Set();
  const pushTrack = (id, title, text, source) => {
    const cleanText = cleanStr(text);
    if (!cleanText || cleanText.length < 3) return;
    const key = cleanText.toLowerCase();
    if (seenText.has(key)) return;
    seenText.add(key);
    tracks.push({ id, title: cleanStr(title) || 'Audio Recap', text: cleanText, source });
  };

  const flexMods = Array.isArray(state?.dailyPack?.flexibleModules) ? state.dailyPack.flexibleModules : [];
  flexMods.forEach((m, idx) => {
    pushTrack(`recap:flex:${m.id || idx}`, `${m.badgeLabel || 'Spotlight'}: ${m.title}`, m.audioText || m.sideBySideSurgery?.upgraded || m.cueEn, 'flexible');
  });

  const streamA = Array.isArray(state?.streamAQueue) ? state.streamAQueue : [];
  streamA.slice(0, 12).forEach((entry, idx) => {
    const upgraded = entry?.sideBySideSurgery?.upgraded || entry?.upgraded || entry?.target || entry?.word || '';
    pushTrack(`recap:sa:${entry?.atomicCode || idx}`, `Stream A: ${entry?.atomicCode || entry?.word || 'Surgery'}`, upgraded, 'stream_a');
  });

  const speeches = Array.isArray(state?.speeches) ? state.speeches : [];
  const speechIds = new Set(Array.isArray(state?.dailyPack?.speechIds) ? state.dailyPack.speechIds : []);
  const packSpeeches = speechIds.size ? speeches.filter(s => speechIds.has(s.id)) : speeches.slice(0, 2);
  packSpeeches.forEach((sp, idx) => {
    const rows = Array.isArray(sp?.surgery?.rows) ? sp.surgery.rows : [];
    if (rows.length) {
      rows.slice(0, 6).forEach((r, rIdx) => {
        pushTrack(`recap:sp:${sp.id || idx}:${rIdx}`, `Speech Surgery · ${sp.title || 'Line ' + (rIdx + 1)}`, r.upgraded || r.text, 'speech');
      });
    } else if (sp?.scriptEn) {
      pushTrack(`recap:sp:${sp.id || idx}`, sp.title || 'Speech Recap', sp.scriptEn.slice(0, 240), 'speech');
    }
  });

  const summaryLabel = tracks.length
    ? `${tracks.length} clip${tracks.length === 1 ? '' : 's'} ready (Spotlight + Stream A + Pack)`
    : 'Play today\'s Pocket Radio queue';

  return {
    tracks,
    totalCount: tracks.length,
    summaryLabel
  };
}
