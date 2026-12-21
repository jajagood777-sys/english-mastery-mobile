/**
 * In-Place Speech Side-by-Side 1-to-1 Surgery Data & Row Renderer — v22.6.0
 * Zero extra stages, zero extra cards, zero extra toolbar buttons:
 * plugs directly into the existing Speech pool and existing Synced Subtitles list.
 */

export const BUILTIN_SPEECH_SURGERY_CARDS = Object.freeze([
  {
    id: 'surgery:builtin:C039',
    cardCode: 'C039',
    title: 'C039 · Smartphone Ban in Schools (Band 6.0 → 7.5+)',
    bandUpgrade: 'Band 6.0 → 7.5+',
    rows: [
      {
        label: 'S1',
        fixLabel: 'S1 Fix',
        originalSegments: [
          { text: "I think it's", mark: '①', highlight: true },
          { text: ' imperative that ' },
          { text: 'school imposes', mark: '②', highlight: true },
          { text: ' strict restrictions on ' },
          { text: 'smart phone using', mark: '③', highlight: true },
          { text: ' and this approach is ' },
          { text: 'honestly', mark: '④', highlight: true },
          { text: ' beneficial in many ' },
          { text: 'class', mark: '⑤', highlight: true },
          { text: ' contexts.' }
        ],
        fixedSegments: [
          { text: 'I strongly agree that it is', mark: '❶', bold: true },
          { text: ' imperative that ' },
          { text: 'schools impose', mark: '❷', bold: true },
          { text: ' strict restrictions on ' },
          { text: 'smartphone use', mark: '❸', bold: true },
          { text: ', as this policy is ' },
          { text: 'genuinely', mark: '❹', bold: true },
          { text: ' beneficial in most ' },
          { text: 'classroom', mark: '❺', bold: true },
          { text: ' contexts.' }
        ],
        notes: [
          '❶ 0 contractions',
          '❷ subjunctive: impose',
          '❸ noun: smartphone use',
          '❹ formal tone',
          '❺ classroom contexts'
        ],
        speakText: 'I strongly agree that it is imperative that schools impose strict restrictions on smartphone use, as this policy is genuinely beneficial in most classroom contexts.'
      },
      {
        label: 'S2',
        fixLabel: 'S2 Fix',
        originalSegments: [
          { text: 'Excessively long time of phone using deprived', mark: '①', highlight: true },
          { text: ' our students of ' },
          { text: 'consistant', mark: '②', highlight: true },
          { text: ' concentration.' }
        ],
        fixedSegments: [
          { text: 'Excessive phone use deprives', mark: '❶', bold: true },
          { text: ' students of ' },
          { text: 'sustained / consistent', mark: '❷', bold: true },
          { text: ' concentration.' }
        ],
        notes: [
          '❶ concise subject + present general truth',
          '❷ spell: consistent (-ent)'
        ],
        speakText: 'Excessive phone use deprives students of sustained concentration.'
      },
      {
        label: 'S3',
        fixLabel: 'S3 Fix',
        originalSegments: [
          { text: 'For instance, students may think about the videos they previously ' },
          { text: 'watch', mark: '①', highlight: true },
          { text: ' or the ' },
          { text: 'game', mark: '②', highlight: true },
          { text: ' they could be playing. ' },
          { text: 'It could trigger a backlash between parents and society.', mark: '③', highlight: true }
        ],
        fixedSegments: [
          { text: 'For instance, students often dwell on videos they recently ' },
          { text: 'watched', mark: '❶', bold: true },
          { text: ' or ' },
          { text: 'games', mark: '❷', bold: true },
          { text: ' they could be playing. ' },
          { text: 'Although a strict ban might initially trigger a backlash from some students,', mark: '❸', bold: true },
          { text: ' ...' }
        ],
        notes: [
          '❶ past tense',
          '❷ plural parallel',
          '❸ concession + backlash from',
          'initially /ɪˈnɪʃ·ə·li/ (4 syl, stress on NISH)'
        ],
        speakText: 'For instance, students often dwell on videos they recently watched or games they could be playing. Although a strict ban might initially trigger a backlash from some students,'
      },
      {
        label: 'S4',
        fixLabel: 'S4 Fix',
        originalSegments: [
          { text: 'In my opinion, students should ' },
          { text: 'build a habit of learning without phone', mark: '①', highlight: true },
          { text: '. Ultimately, ' },
          { text: 'it will be much more effective than long screen time', mark: '②', highlight: true },
          { text: '.' }
        ],
        fixedSegments: [
          { text: 'In my opinion, learners should ' },
          { text: 'get into the habit of studying without their phones', mark: '❶', bold: true },
          { text: '. Ultimately, ' },
          { text: 'a phone-free environment makes learning far more effective', mark: '❷', bold: true },
          { text: '.' }
        ],
        notes: [
          '❶ countable plural (their phones)',
          '❷ compare two nouns cleanly'
        ],
        speakText: 'In my opinion, learners should get into the habit of studying without their phones. Ultimately, a phone-free environment makes learning far more effective.'
      }
    ],
    fullModel: 'I strongly agree that it is imperative that schools impose strict restrictions on smartphone use during study hours, as this policy is genuinely beneficial in most classroom contexts. Excessive phone use deprives students of sustained concentration. For instance, students often dwell on videos they recently watched or games they could be playing instead of focusing on lessons. Although a strict ban might initially trigger a backlash from some students, learners should get into the habit of studying without their phones. Ultimately, a phone-free environment makes learning far more effective.'
  }
]);

export const BUILTIN_SURGERY_SPEECHES = Object.freeze(
  BUILTIN_SPEECH_SURGERY_CARDS.map((card) => ({
    id: `speech:builtin:${card.cardCode}`,
    sourceId: card.cardCode,
    packId: 'builtin-speech-surgery',
    title: card.title,
    scriptEn: card.fullModel,
    scriptSha256: null,
    audioVoice: 'af_heart',
    sourceType: '1-to-1 Surgery',
    sourceReference: null,
    authorOrSpeaker: 'Day 09 IELTS Task 1 · Band 6.0 → 7.5+',
    surgery: card
  }))
);

function cleanStr(v) {
  return String(v ?? '').replace(/\s+/g, ' ').trim();
}

function normalizeSegments(rawSegs, fallbackText) {
  if (Array.isArray(rawSegs) && rawSegs.length) {
    return rawSegs
      .filter((s) => s && typeof s === 'object' && typeof s.text === 'string' && s.text.length > 0)
      .map((s) => ({
        text: String(s.text),
        mark: s.mark ? cleanStr(s.mark) : '',
        highlight: Boolean(s.highlight),
        bold: Boolean(s.bold)
      }));
  }
  const plain = cleanStr(fallbackText);
  return plain ? [{ text: plain, mark: '', highlight: false, bold: false }] : [];
}

export function normalizeSurgeryData(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rawRows = Array.isArray(raw.rows) ? raw.rows : (Array.isArray(raw.pairs) ? raw.pairs : []);
  const rows = [];
  for (let i = 0; i < rawRows.length; i++) {
    const r = rawRows[i];
    if (!r || typeof r !== 'object') continue;
    const originalSegments = normalizeSegments(r.originalSegments || r.original_segments, r.original || r.originalText || r.draft);
    const fixedSegments = normalizeSegments(r.fixedSegments || r.fixed_segments, r.fixed || r.fixedText || r.upgraded);
    if (!originalSegments.length && !fixedSegments.length) continue;
    const notes = Array.isArray(r.notes) ? r.notes.map(cleanStr).filter(Boolean) : [];
    const speakText = cleanStr(r.speakText || r.speak_text) || fixedSegments.map((s) => s.text).join('').replace(/\s+/g, ' ').trim();
    rows.push({
      label: cleanStr(r.label) || `S${i + 1}`,
      fixLabel: cleanStr(r.fixLabel || r.fix_label) || `S${i + 1} Fix`,
      originalSegments,
      fixedSegments,
      notes,
      speakText
    });
  }
  const fullModel = cleanStr(raw.fullModel || raw.full_model);
  if (!rows.length && !fullModel) return null;
  return {
    id: cleanStr(raw.id) || 'surgery:custom',
    cardCode: cleanStr(raw.cardCode || raw.card_code) || 'SURGERY',
    title: cleanStr(raw.title) || 'Side-by-Side 1-to-1 Surgery',
    bandUpgrade: cleanStr(raw.bandUpgrade || raw.band_upgrade) || 'Band 6.0 → 7.5+',
    rows,
    fullModel
  };
}

export function resolveSpeechSurgery(speech) {
  const custom = normalizeSurgeryData(
    speech?.surgery || speech?.sideBySideSurgery || speech?.side_by_side_surgery || null
  );
  return custom || null;
}

export function isFictionRetellingSpeech(speech) {
  if (!speech || typeof speech !== 'object') return false;
  if (resolveSpeechSurgery(speech)) return false;
  const haystack = [
    speech.title,
    speech.sourceType,
    speech.authorOrSpeaker
  ].map(cleanStr).join(' ').toLowerCase();
  return /\bretelling\b/.test(haystack) || /\baperture\b/.test(haystack) || /\bguzhenren\b/.test(haystack);
}

export function mergeBuiltinSurgerySpeeches(pool = []) {
  const list = Array.isArray(pool) ? [...pool] : [];
  const seenIds = new Set(list.map((s) => String(s?.id || '')));
  const seenCodes = new Set(list.map((s) => String(s?.sourceId || '').toUpperCase()));
  for (const item of BUILTIN_SURGERY_SPEECHES) {
    if (!seenIds.has(item.id) && !seenCodes.has(String(item.sourceId).toUpperCase())) {
      list.push(item);
    }
  }
  // v22.6.0: Standard Speech mode puts Side-by-Side Stream A Surgery FIRST,
  // other non-fiction speeches next, and generic fiction retellings last.
  const surgeryFirst = [];
  const standardNext = [];
  const fictionLast = [];
  for (const item of list) {
    if (resolveSpeechSurgery(item)) surgeryFirst.push(item);
    else if (isFictionRetellingSpeech(item)) fictionLast.push(item);
    else standardNext.push(item);
  }
  return [...surgeryFirst, ...standardNext, ...fictionLast];
}

function appendSegments(parent, segments, mode) {
  for (const seg of segments) {
    if (mode === 'orig' && seg.highlight) {
      const span = document.createElement('span');
      span.className = 'yd-surg-orig-hl';
      span.textContent = seg.text;
      parent.append(span);
    } else if (mode === 'fix' && seg.bold) {
      const strong = document.createElement('strong');
      strong.className = 'yd-surg-fix-bold';
      strong.textContent = seg.text;
      parent.append(strong);
    } else {
      parent.append(document.createTextNode(seg.text));
    }
    if (seg.mark) {
      const mark = document.createElement('span');
      mark.className = mode === 'orig' ? 'yd-surg-mark-hollow' : 'yd-surg-mark-solid';
      mark.textContent = seg.mark;
      parent.append(mark);
    }
  }
}

/**
 * Renders 1-to-1 Original vs Fix columns directly inside an existing subtitle row button
 * (no extra panels or stages).
 */
export function buildInlineSurgeryRowContent(row) {
  const wrap = document.createElement('div');
  wrap.className = 'yd-sub-surgery-grid';

  const left = document.createElement('div');
  left.className = 'yd-sub-surgery-col yd-sub-surgery-orig';
  const leftTag = document.createElement('div');
  leftTag.className = 'yd-sub-surgery-label';
  leftTag.textContent = `${row.label} · Your Draft`;
  const leftText = document.createElement('div');
  leftText.className = 'yd-sub-surgery-body';
  appendSegments(leftText, row.originalSegments, 'orig');
  left.append(leftTag, leftText);

  const right = document.createElement('div');
  right.className = 'yd-sub-surgery-col yd-sub-surgery-fix';
  const rightTag = document.createElement('div');
  rightTag.className = 'yd-sub-surgery-label is-fix';
  rightTag.textContent = `${row.fixLabel} · Band 7.5+`;
  const rightText = document.createElement('div');
  rightText.className = 'yd-sub-surgery-body radio-sub-text';
  appendSegments(rightText, row.fixedSegments, 'fix');
  right.append(rightTag, rightText);

  if (row.notes && row.notes.length) {
    const notesEl = document.createElement('div');
    notesEl.className = 'yd-surg-notes';
    notesEl.textContent = row.notes.join(' · ');
    right.append(notesEl);
  }

  wrap.append(left, right);
  return wrap;
}
